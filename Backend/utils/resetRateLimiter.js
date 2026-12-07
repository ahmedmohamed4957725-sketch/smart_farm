
import { RateLimiterMemory } from "rate-limiter-flexible";

// One request every 60 seconds
export const resendLimiter = new RateLimiterMemory({
    points: 1,
    duration: 60,
});

// Maximum 5 requests in 10 minutes.
// Exceeding the limit blocks requests for 1 hour.
export const burstLimiter = new RateLimiterMemory({
    points: 5,
    duration: 10 * 60,
    blockDuration: 60 * 60,
});
