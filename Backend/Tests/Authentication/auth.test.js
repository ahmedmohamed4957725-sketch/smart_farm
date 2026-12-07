import { describe, it, expect, beforeEach, vi } from "vitest";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import "temporal-polyfill/full/global";
import {
    app,
    db,
    request,
    uniqueEmail,
    createTestUser,
    registerUser,
    loginUser,
    authHeader
} from "../helpers.js";
import { hashRefreshToken } from "../../Utils/generateToken.js";

// Never call real third-party services during tests.
vi.mock("../../Config/google.js", () => ({
    default: { verifyIdToken: vi.fn() }
}));
vi.mock("../../Utils/mailer.js", () => ({
    sendResetCode: vi.fn().mockResolvedValue(undefined)
}));

import googleClient from "../../Config/google.js";
import { sendResetCode } from "../../Utils/mailer.js";

beforeEach(() => {
    vi.clearAllMocks();
    sendResetCode.mockResolvedValue(undefined);
});

// ---------------------------------------------------------------------------
// Register
// ---------------------------------------------------------------------------
describe("POST /register", () => {
    it("registers a new user and returns tokens + user payload", async () => {
        const { res, payload } = await registerUser({ name: "Ahmed" });

        expect(res.status).toBe(201);
        expect(res.body.message).toBe("User registered successfully");
        expect(res.body.user).toEqual({
            id: expect.any(String),
            name: "Ahmed",
            email: payload.email,
            // The schema defaults new users to the "USER" role.
            role: "USER"
        });
        expect(typeof res.body.accessToken).toBe("string");
        expect(typeof res.body.refreshToken).toBe("string");
    });

    it("stores the password hashed, never in plain text", async () => {
        const { payload } = await registerUser();

        const user = await db.orm.public.Users.first({ email: payload.email });

        expect(user.password).not.toBe(payload.password);
        await expect(bcrypt.compare(payload.password, user.password)).resolves.toBe(true);
    });

    it("returns 400 when required fields are missing", async () => {
        const res = await request(app).post("/register").send({ email: "x@y.com" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Name, email and password are required" });
    });

    it("returns 409 when the email already exists", async () => {
        const { payload } = await registerUser();

        const res = await request(app)
            .post("/register")
            .send({ name: "Dup", email: payload.email, password: "Password123" });

        expect(res.status).toBe(409);
        expect(res.body).toEqual({ message: "User already exists" });
    });

    it("does not enforce an email format (current behaviour)", async () => {
        // The controller only checks presence, so a malformed address is accepted.
        const res = await request(app)
            .post("/register")
            .send({ name: "Bad Email", email: "not-an-email", password: "Password123" });

        expect(res.status).toBe(201);
        if (res.body.user) {
            const { trackUser } = await import("../helpers.js");
            trackUser(res.body.user.id);
        }
    });
});

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------
describe("POST /login", () => {
    it("logs in with valid credentials and returns tokens", async () => {
        const { email, password } = await createTestUser({ name: "Login User" });

        const res = await loginUser(email, password);

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Login successful");
        expect(res.body.user).toEqual({
            id: expect.any(String),
            name: "Login User",
            email,
            role: "USER"
        });
        expect(typeof res.body.accessToken).toBe("string");
    });

    it("issues a valid access token containing the numeric user id", async () => {
        const { user, email, password } = await createTestUser();

        const res = await loginUser(email, password);
        const decoded = jwt.verify(res.body.accessToken, process.env.JWT_SECRET);

        expect(decoded.id).toBe(Number(user.id));
        expect(decoded.email).toBe(email);
    });

    it("persists a refresh-token session hashed in the database", async () => {
        const { email, password } = await createTestUser();

        const res = await loginUser(email, password);
        const tokenHash = hashRefreshToken(res.body.refreshToken);
        const session = await db.orm.public.RefreshTokens.first({ tokenHash });

        expect(session).toBeTruthy();
        expect(session.revokedAt).toBeNull();
    });

    it("returns 401 for a wrong password", async () => {
        const { email } = await createTestUser();

        const res = await loginUser(email, "WrongPassword");

        expect(res.status).toBe(401);
        expect(res.body).toEqual({ message: "Invalid password" });
    });

    it("returns 401 for a non-existent email", async () => {
        const res = await loginUser(uniqueEmail("ghost"), "Password123");

        expect(res.status).toBe(401);
        expect(res.body).toEqual({ message: "Invalid email" });
    });

    it("returns 400 when credentials are missing", async () => {
        const res = await request(app).post("/login").send({ email: "a@b.com" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Email and password are required" });
    });
});

// ---------------------------------------------------------------------------
// Google
// ---------------------------------------------------------------------------
describe("POST /google", () => {
    it("returns 400 when the credential is missing", async () => {
        const res = await request(app).post("/google").send({});

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Google credential is required" });
    });

    it("returns 401 when Google verification fails", async () => {
        googleClient.verifyIdToken.mockRejectedValueOnce(new Error("bad token"));

        const res = await request(app).post("/google").send({ credential: "invalid" });

        expect(res.status).toBe(401);
        expect(res.body).toEqual({ message: "Google authentication failed" });
    });

    it("creates a new user on first Google login", async () => {
        const email = uniqueEmail("google");
        googleClient.verifyIdToken.mockResolvedValueOnce({
            getPayload: () => ({ sub: "google-sub-1", email, name: "Google User" })
        });

        const res = await request(app).post("/google").send({ credential: "valid" });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Google login successful");
        expect(res.body.user.email).toBe(email);
        const { trackUser } = await import("../helpers.js");
        trackUser(res.body.user.id);

        const created = await db.orm.public.Users.first({ email });
        expect(created.googleId).toBe("google-sub-1");
    });

    it("links the google id for an existing email-only user", async () => {
        const { user, email } = await createTestUser();
        googleClient.verifyIdToken.mockResolvedValueOnce({
            getPayload: () => ({ sub: "google-sub-2", email, name: "Existing" })
        });

        const res = await request(app).post("/google").send({ credential: "valid" });

        expect(res.status).toBe(200);
        const updated = await db.orm.public.Users.first({ id: Number(user.id) });
        expect(updated.googleId).toBe("google-sub-2");
    });

    it("returns 401 when the Google payload misses required info", async () => {
        googleClient.verifyIdToken.mockResolvedValueOnce({
            getPayload: () => ({ sub: null, email: null, name: null })
        });

        const res = await request(app).post("/google").send({ credential: "valid" });

        expect(res.status).toBe(401);
        expect(res.body).toEqual({ message: "Invalid Google account" });
    });
});

// ---------------------------------------------------------------------------
// Refresh token
// ---------------------------------------------------------------------------
describe("POST /refresh", () => {
    it("rotates tokens and revokes the old refresh token", async () => {
        const { res: reg } = await registerUser();
        const oldRefresh = reg.body.refreshToken;

        const res = await request(app).post("/refresh").send({ refreshToken: oldRefresh });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Token refreshed successfully");
        expect(typeof res.body.accessToken).toBe("string");
        expect(res.body.refreshToken).not.toBe(oldRefresh);

        const oldSession = await db.orm.public.RefreshTokens.first({
            tokenHash: hashRefreshToken(oldRefresh)
        });
        expect(oldSession.revokedAt).not.toBeNull();
    });

    it("rejects the rotated (old) token afterwards", async () => {
        const { res: reg } = await registerUser();
        const oldRefresh = reg.body.refreshToken;

        await request(app).post("/refresh").send({ refreshToken: oldRefresh });
        const res = await request(app).post("/refresh").send({ refreshToken: oldRefresh });

        expect(res.status).toBe(401);
    });

    it("returns 401 when the refresh token is missing", async () => {
        const res = await request(app).post("/refresh").send({});

        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Refresh token is required");
    });

    it("returns 401 for a malformed refresh token", async () => {
        const res = await request(app).post("/refresh").send({ refreshToken: "not-a-jwt" });

        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Invalid or expired refresh token");
        expect(res.body.error).toBeTruthy();
    });

    it("returns 401 for an expired session", async () => {
        const { res: reg } = await registerUser();
        const refresh = reg.body.refreshToken;

        const session = await db.orm.public.RefreshTokens.first({
            tokenHash: hashRefreshToken(refresh)
        });
        await db.orm.public.RefreshTokens.where({ id: session.id }).update({
            expiresAt: Temporal.Now.instant().subtract({ hours: 1 })
        });

        const res = await request(app).post("/refresh").send({ refreshToken: refresh });

        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Refresh token is invalid or revoked");
    });

    it("returns 401 for a revoked session", async () => {
        const { res: reg } = await registerUser();
        const refresh = reg.body.refreshToken;

        await request(app).post("/logout").send({ refreshToken: refresh });
        const res = await request(app).post("/refresh").send({ refreshToken: refresh });

        expect(res.status).toBe(401);
    });
});

// ---------------------------------------------------------------------------
// Logout
// ---------------------------------------------------------------------------
describe("POST /logout", () => {
    it("revokes the current refresh token", async () => {
        const { res: reg } = await registerUser();
        const refresh = reg.body.refreshToken;

        const res = await request(app).post("/logout").send({ refreshToken: refresh });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Logged out successfully" });

        const session = await db.orm.public.RefreshTokens.first({
            tokenHash: hashRefreshToken(refresh)
        });
        expect(session.revokedAt).not.toBeNull();
    });

    it("returns 400 when the refresh token is missing", async () => {
        const res = await request(app).post("/logout").send({});

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Refresh token is required" });
    });

    it("is idempotent for an unknown token", async () => {
        const res = await request(app)
            .post("/logout")
            .send({ refreshToken: "unknown-token" });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Logged out successfully" });
    });
});

// ---------------------------------------------------------------------------
// Forgot password + OTP + reset
// ---------------------------------------------------------------------------
describe("POST /forgot", () => {
    it("returns 400 when email is missing", async () => {
        const res = await request(app).post("/forgot").send({});

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Email is required" });
    });

    it("returns a generic 200 for an unknown email (no email sent)", async () => {
        const res = await request(app).post("/forgot").send({ email: uniqueEmail("ghost") });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Email not found" });
        expect(sendResetCode).not.toHaveBeenCalled();
    });

    it("stores a hashed OTP and sends the code for an existing user", async () => {
        const { user, email } = await createTestUser();

        const res = await request(app).post("/forgot").send({ email });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Password reset code sent successfully" });
        expect(sendResetCode).toHaveBeenCalledTimes(1);

        const record = await db.orm.public.PasswordResetTokens.first({
            userId: Number(user.id)
        });
        expect(record.codeHash).toBeTruthy();
        expect(record.verifiedAt).toBeNull();
    });

    it("rate limits repeated requests for the same email", async () => {
        const { email } = await createTestUser();

        const first = await request(app).post("/forgot").send({ email });
        const second = await request(app).post("/forgot").send({ email });

        expect(first.status).toBe(200);
        expect(second.status).toBe(429);
        expect(second.body.message).toBe("Too many requests. Please try again later.");
        expect(typeof second.body.retryAfter).toBe("number");
    });
});

const startResetFlow = async () => {
    const { user, email } = await createTestUser();
    sendResetCode.mockClear();

    await request(app).post("/forgot").send({ email });
    const code = sendResetCode.mock.calls.at(-1)[1];

    const verifyRes = await request(app)
        .post("/verify-reset-code")
        .send({ email, code });

    return { user, email, code, verifyRes, resetToken: verifyRes.body.resetToken };
};

describe("POST /verify-reset-code", () => {
    it("returns 400 when email or code is missing", async () => {
        const res = await request(app).post("/verify-reset-code").send({ email: "a@b.com" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Email and code are required" });
    });

    it("returns 400 for a non-existent user", async () => {
        const res = await request(app)
            .post("/verify-reset-code")
            .send({ email: uniqueEmail("ghost"), code: "123456" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Invalid or expired code" });
    });

    it("verifies a correct code and returns a reset token", async () => {
        const { verifyRes } = await startResetFlow();

        expect(verifyRes.status).toBe(200);
        expect(verifyRes.body.message).toBe("Code verified successfully");
        expect(typeof verifyRes.body.resetToken).toBe("string");
    });

    it("returns 400 for an incorrect code and counts the attempt", async () => {
        const { user, email } = await createTestUser();
        await request(app).post("/forgot").send({ email });

        const res = await request(app)
            .post("/verify-reset-code")
            .send({ email, code: "000000" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Invalid or expired code" });

        const record = await db.orm.public.PasswordResetTokens.first({
            userId: Number(user.id)
        });
        expect(record.attempts).toBe(1);
    });

    it("returns 400 when the code has expired", async () => {
        const { user, email, code } = await startResetFlow();
        await db.orm.public.PasswordResetTokens.where({ userId: Number(user.id) }).update({
            expiresAt: Temporal.Now.instant().subtract({ minutes: 1 })
        });
        void code;

        const res = await request(app)
            .post("/verify-reset-code")
            .send({ email, code: "123456" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Code has expired" });
    });

    it("returns 400 when the code was already used", async () => {
        const { user, email, code } = await startResetFlow();
        await db.orm.public.PasswordResetTokens.where({ userId: Number(user.id) }).update({
            verifiedAt: Temporal.Now.instant()
        });

        const res = await request(app)
            .post("/verify-reset-code")
            .send({ email, code });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Code has already been used" });
    });

    it("returns 429 after too many attempts", async () => {
        const { user, email, code } = await startResetFlow();
        await db.orm.public.PasswordResetTokens.where({ userId: Number(user.id) }).update({
            attempts: 5,
            verifiedAt: null
        });

        const res = await request(app)
            .post("/verify-reset-code")
            .send({ email, code });

        expect(res.status).toBe(429);
        expect(res.body.message).toBe("Too many attempts. Request a new code.");
    });
});

describe("POST /reset-password", () => {
    it("returns 400 when fields are missing", async () => {
        const res = await request(app).post("/reset-password").send({ resetToken: "x" });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Reset token and new password are required");
    });

    it("returns 400 when the new password is too short", async () => {
        const res = await request(app)
            .post("/reset-password")
            .send({ resetToken: "x", newPassword: "short" });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Password must be at least 8 characters");
    });

    it("returns 400 for an invalid reset token", async () => {
        const res = await request(app)
            .post("/reset-password")
            .send({ resetToken: "invalid", newPassword: "NewPassword123" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Invalid or expired reset token" });
    });

    it("resets the password, hashes it and invalidates sessions", async () => {
        const { user, email, resetToken } = await startResetFlow();

        const res = await request(app)
            .post("/reset-password")
            .send({ resetToken, newPassword: "BrandNewPass123" });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe(
            "Password reset successfully. Please login again."
        );

        const updated = await db.orm.public.Users.first({ id: Number(user.id) });
        expect(updated.password).not.toBe("BrandNewPass123");
        await expect(bcrypt.compare("BrandNewPass123", updated.password)).resolves.toBe(true);

        // The reset record is consumed.
        const record = await db.orm.public.PasswordResetTokens.first({
            userId: Number(user.id)
        });
        expect(record).toBeFalsy();

        // The new password works for login.
        const login = await loginUser(email, "BrandNewPass123");
        expect(login.status).toBe(200);
    });

    it("rejects reuse of an already consumed reset token", async () => {
        const { resetToken } = await startResetFlow();

        await request(app)
            .post("/reset-password")
            .send({ resetToken, newPassword: "BrandNewPass123" });

        const res = await request(app)
            .post("/reset-password")
            .send({ resetToken, newPassword: "AnotherPass123" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: "Invalid or expired reset token" });
    });
});
