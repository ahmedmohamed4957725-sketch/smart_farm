import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
} from "../../Utils/generateToken.js";

describe("Utils/generateToken", () => {
    const user = { id: 7, email: "token@smartfarm.test", name: "Token User" };

    it("generates a verifiable access token with the user payload", () => {
        const token = generateAccessToken(user);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        expect(decoded.id).toBe(7);
        expect(decoded.email).toBe(user.email);
        expect(decoded.name).toBe(user.name);
    });

    it("serialises BigInt ids as numbers in the access token", () => {
        const token = generateAccessToken({ ...user, id: 7n });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        expect(decoded.id).toBe(7);
        expect(typeof decoded.id).toBe("number");
    });

    it("generates a verifiable refresh token carrying only the id", () => {
        const token = generateRefreshToken(user);
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

        expect(decoded.id).toBe(7);
        expect(decoded.email).toBeUndefined();
    });

    it("hashes refresh tokens deterministically with sha256 (64 hex chars)", () => {
        const hashA = hashRefreshToken("some-refresh-token");
        const hashB = hashRefreshToken("some-refresh-token");

        expect(hashA).toBe(hashB);
        expect(hashA).toMatch(/^[a-f0-9]{64}$/);
    });

    it("produces different hashes for different tokens", () => {
        expect(hashRefreshToken("a")).not.toBe(hashRefreshToken("b"));
    });
});
