import { describe, it, expect } from "vitest";
import { RateLimiterMemory } from "rate-limiter-flexible";
import {
    resendLimiter,
    burstLimiter
} from "../../Utils/resetRateLimiter.js";

// Use unique keys so these tests never interfere with the application tests
// (both share the same in-memory limiter singletons).
const key = (label) => `${label}-${Date.now()}-${Math.random().toString(36).slice(2)}`;

describe("Utils/resetRateLimiter", () => {
    it("resendLimiter blocks a second immediate request for the same key", async () => {
        const k = key("resend");

        await expect(resendLimiter.consume(k)).resolves.toBeTruthy();
        await expect(resendLimiter.consume(k)).rejects.toBeTruthy();
    });

    it("burstLimiter allows 5 requests then blocks the 6th", async () => {
        const k = key("burst");

        for (let i = 0; i < 5; i += 1) {
            await expect(burstLimiter.consume(k)).resolves.toBeTruthy();
        }

        await expect(burstLimiter.consume(k)).rejects.toBeTruthy();
    });

    it("exposes the expected limiter configuration", () => {
        expect(resendLimiter).toBeInstanceOf(RateLimiterMemory);
        expect(burstLimiter).toBeInstanceOf(RateLimiterMemory);
        expect(resendLimiter.points).toBe(1);
        expect(burstLimiter.points).toBe(5);
    });
});
