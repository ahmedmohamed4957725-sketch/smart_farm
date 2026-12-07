import { db } from "../../src/prisma/db.ts";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createSession } from "./auth.service.js";
import { hashRefreshToken } from "../../Utils/generateToken.js";
import googleClient from "../../Config/google.js";
import { generateOTP, hashOTP, generateResetToken, hashResetToken } from "../../Utils/otp.js";
import { sendResetCode } from "../../Utils/mailer.js";
import { resendLimiter, burstLimiter } from "../../Utils/resetRateLimiter.js";
import { asyncHandler } from "../../Utils/asyncHandler.js";
import ApiError from "../../Utils/ApiError.js";
import { sendResponse } from "../../Utils/responseHandler.js";



const saltRounds = 10;

export const register = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        throw new ApiError(400, "Name, email and password are required");
    }

    const checkUser = await db.orm.public.Users.first({
        email
    });

    if (checkUser) {
        throw new ApiError(409, "User already exists");
    }

    const hashedPassword = await bcrypt.hash(
        password,
        saltRounds
    );

    const user = await db.orm.public.Users.create({
        name,
        email,
        password: hashedPassword
    });

    const { accessToken, refreshToken } = await createSession(user, req);

    return sendResponse(res, 201, "User registered successfully", {
        user: {
            id: String(user.id),
            name: user.name,
            email: user.email,
            role: user.role || null
        },
        accessToken,
        refreshToken
    });
});


export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const user = await db.orm.public.Users.first({
        email
    });

    if (!user) {
        throw new ApiError(401, "Invalid email");
    }

    const match = await bcrypt.compare(
        password,
        user.password
    );

    if (!match) {
        throw new ApiError(401, "Invalid password");
    }

    const { accessToken, refreshToken } = await createSession(user, req);

    return sendResponse(res, 200, "Login successful", {
        user: {
            id: String(user.id),
            name: user.name,
            email: user.email,
            role: user.role || null
        },
        accessToken,
        refreshToken
    });
});


export const googleLogin = asyncHandler(async (req, res) => {
    const { credential } = req.body;

    if (!credential) {
        throw new ApiError(400, "Google credential is required");
    }

    // Kept as a try/catch (not removed) because every failure here must be
    // reported as a 401 "Google authentication failed", which the centralized
    // handler cannot infer on its own.
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        const googleId = payload.sub;
        const email = payload.email;
        const name = payload.name;

        if (!googleId || !email) {
            throw new ApiError(401, "Invalid Google account");
        }

        let user = await db.orm.public.Users.first({
            email
        });

        if (user) {

            if (!user.googleId) {

                user = await db.orm.public.Users
                    .where({ id: user.id })
                    .update({
                        googleId
                    });
            }

        } else {

            user = await db.orm.public.Users.create({
                name,
                email,
                googleId
            });
        }

        const { accessToken, refreshToken } = await createSession(user, req);

        return sendResponse(res, 200, "Google login successful", {
            user: {
                id: String(user.id),
                name: user.name,
                email: user.email,
                role: user.role || null
            },
            accessToken,
            refreshToken
        });

    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        console.error(error);

        throw new ApiError(401, "Google authentication failed");
    }
});

export const logout = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        throw new ApiError(400, "Refresh token is required");
    }

    const tokenHash = hashRefreshToken(refreshToken);

    const session = await db.orm.public.RefreshTokens.first({
        tokenHash
    });

    // Token doesn't exist or already revoked
    if (!session || session.revokedAt !== null) {
        return sendResponse(res, 200, "Logged out successfully");
    }

    const now = Temporal.Now.instant();

    await db.orm.public.RefreshTokens
        .where({ id: session.id })
        .update({
            revokedAt: now
        });

    return sendResponse(res, 200, "Logged out successfully");
});




export const refreshAccessToken = asyncHandler(async (req, res) => {
    // Kept as a try/catch (not removed) because every failure here must be
    // reported as a 401, which the centralized handler cannot infer on its own.
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw new ApiError(401, "Refresh token is required");
        }

        // 1. Verify JWT
        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        // 2. Hash token
        const tokenHash = hashRefreshToken(refreshToken);

        // 3. Find session
        const session = await db.orm.public.RefreshTokens.first({
            tokenHash
        });

        if (!session) {
            throw new ApiError(401, "Refresh token not found");
        }

        // 4. Validate session
        const now = Temporal.Now.instant();

        const isExpired =
            Temporal.Instant.compare(session.expiresAt, now) <= 0;

        if (
            session.userId !== Number(decoded.id) ||
            session.revokedAt !== null ||
            isExpired
        ) {
            throw new ApiError(401, "Refresh token is invalid or revoked");
        }

        // 5. Find user
        const user = await db.orm.public.Users.first({
            id: Number(decoded.id)
        });

        if (!user || !user.isActive) {
            throw new ApiError(401, "User not found or inactive");
        }

        // 6. Revoke old session
        await db.orm.public.RefreshTokens
            .where({ id: session.id })
            .update({
                revokedAt: now
            });

        // 7. Create new session
        const tokens = await createSession(user, req);

        return sendResponse(res, 200, "Token refreshed successfully", {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken
        });

    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        console.error("REFRESH TOKEN ERROR:", error);

        throw new ApiError(401, "Invalid or expired refresh token", {
            error: error?.message
        });
    }
});





export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
        throw new ApiError(400, "Email is required");
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Rate limiting
    try {
        // One request every 60 seconds
        await resendLimiter.consume(normalizedEmail);

        // Maximum 5 requests in 10 minutes
        // Block for 1 hour after exceeding the limit
        await burstLimiter.consume(normalizedEmail);

    } catch (rateLimitError) {
        const retryAfter = Math.ceil(
            rateLimitError.msBeforeNext / 1000
        );

        throw new ApiError(429, "Too many requests. Please try again later.", {
            retryAfter
        });
    }

    const user = await db.orm.public.Users
        .where((user) => user.email.eq(normalizedEmail))
        .first();

    // Don't reveal whether the email exists
    if (!user) {
        return sendResponse(res, 200, "Email not found");
    }

    const code = generateOTP();
    const codeHash = hashOTP(code);

    const expiresAt = Temporal.Instant.fromEpochMilliseconds(
        Date.now() + 5 * 60 * 1000
    );

    await db.orm.public.PasswordResetTokens.upsert({
        create: {
            userId: user.id,
            codeHash,
            expiresAt,
            attempts: 0,
        },
        update: {
            codeHash,
            expiresAt,
            attempts: 0,
            verifiedAt: null,
            resetTokenHash: null,
            resetTokenExpiresAt: null,
        },
        conflictOn: {
            userId: user.id,
        },
    });

    await sendResetCode(normalizedEmail, code);

    return sendResponse(res, 200, "Password reset code sent successfully");
});


export const verifyResetCode = asyncHandler(async (req, res) => {
    const { email, code } = req.body;

    if (!email || !code) {
        throw new ApiError(400, "Email and code are required");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await db.orm.public.Users
        .where((user) => user.email.eq(normalizedEmail))
        .first();

    if (!user) {
        throw new ApiError(400, "Invalid or expired code");
    }

    const resetRecord = await db.orm.public.PasswordResetTokens
        .where((token) => token.userId.eq(user.id))
        .first();

    if (!resetRecord || !resetRecord.codeHash) {
        throw new ApiError(400, "Invalid or expired code");
    }

    if (resetRecord.expiresAt.epochMilliseconds <= Date.now()) {
        throw new ApiError(400, "Code has expired");
    }

    if (resetRecord.verifiedAt) {
        throw new ApiError(400, "Code has already been used");
    }

    if (resetRecord.attempts >= 5) {
        throw new ApiError(429, "Too many attempts. Request a new code.");
    }

    const codeHash = hashOTP(code);

    if (codeHash !== resetRecord.codeHash) {
        await db.orm.public.PasswordResetTokens
            .where((token) => token.userId.eq(user.id))
            .update({
                attempts: resetRecord.attempts + 1,
            });

        throw new ApiError(400, "Invalid or expired code");
    }

    const resetToken = generateResetToken();
    const resetTokenHash = hashResetToken(resetToken);

    const resetTokenExpiresAt = Temporal.Instant.fromEpochMilliseconds(
        Date.now() + 10 * 60 * 1000
    );

    await db.orm.public.PasswordResetTokens
        .where((token) => token.userId.eq(user.id))
        .update({
            verifiedAt: Temporal.Now.instant(),
            resetTokenHash,
            resetTokenExpiresAt,
        });

    return sendResponse(res, 200, "Code verified successfully", {
        resetToken
    });
});

export const resetPassword = asyncHandler(async (req, res) => {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
        throw new ApiError(400, "Reset token and new password are required");
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters");
    }

    const resetTokenHash = hashResetToken(resetToken);

    const resetRecord = await db.orm.public.PasswordResetTokens
        .where((token) =>
            token.resetTokenHash.eq(resetTokenHash)
        )
        .first();

    if (!resetRecord || !resetRecord.resetTokenExpiresAt) {
        throw new ApiError(400, "Invalid or expired reset token");
    }

    if (
        resetRecord.resetTokenExpiresAt.epochMilliseconds <= Date.now()
    ) {
        throw new ApiError(400, "Invalid or expired reset token");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.orm.public.Users
        .where((user) => user.id.eq(resetRecord.userId))
        .update({
            password: hashedPassword,
        });

    // Invalidate all refresh tokens
    await db.orm.public.RefreshTokens
        .where((token) => token.userId.eq(resetRecord.userId))
        .delete();

    // Delete the used reset record
    await db.orm.public.PasswordResetTokens
        .where((token) => token.userId.eq(resetRecord.userId))
        .delete();

    return sendResponse(res, 200, "Password reset successfully. Please login again.");
});
