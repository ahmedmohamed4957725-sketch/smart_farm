import { describe, it, expect } from "vitest";
import {
    generateOTP,
    hashOTP,
    generateResetToken,
    hashResetToken
} from "../../Utils/otp.js";

describe("Utils/otp", () => {
    it("generates a 6-digit numeric OTP string", () => {
        for (let i = 0; i < 20; i += 1) {
            const otp = generateOTP();
            expect(typeof otp).toBe("string");
            expect(otp).toMatch(/^[0-9]{6}$/);
            expect(Number(otp)).toBeGreaterThanOrEqual(100000);
            expect(Number(otp)).toBeLessThan(1000000);
        }
    });

    it("hashes OTPs deterministically", () => {
        const code = "123456";
        expect(hashOTP(code)).toBe(hashOTP(code));
        expect(hashOTP(code)).toMatch(/^[a-f0-9]{64}$/);
    });

    it("produces different OTP hashes for different codes", () => {
        expect(hashOTP("111111")).not.toBe(hashOTP("222222"));
    });

    it("generates a 64-char hex reset token", () => {
        const token = generateResetToken();
        expect(token).toMatch(/^[a-f0-9]{64}$/);
    });

    it("generates unique reset tokens", () => {
        expect(generateResetToken()).not.toBe(generateResetToken());
    });

    it("hashes reset tokens deterministically", () => {
        const token = generateResetToken();
        expect(hashResetToken(token)).toBe(hashResetToken(token));
        expect(hashResetToken(token)).toMatch(/^[a-f0-9]{64}$/);
    });
});
