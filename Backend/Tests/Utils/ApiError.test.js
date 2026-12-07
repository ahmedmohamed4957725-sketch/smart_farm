import { describe, it, expect } from "vitest";
import ApiError from "../../Utils/ApiError.js";

describe("Utils/ApiError", () => {
    it("stores the status code and message", () => {
        const err = new ApiError(404, "Farm not found");

        expect(err).toBeInstanceOf(Error);
        expect(err.name).toBe("ApiError");
        expect(err.statusCode).toBe(404);
        expect(err.message).toBe("Farm not found");
    });

    it("is operational by default", () => {
        const err = new ApiError(400, "Bad request");
        expect(err.isOperational).toBe(true);
    });

    it("accepts optional details and a non-operational flag", () => {
        const err = new ApiError(429, "Too many requests", { retryAfter: 30 }, false);

        expect(err.statusCode).toBe(429);
        expect(err.details).toEqual({ retryAfter: 30 });
        expect(err.isOperational).toBe(false);
    });

    it("defaults details to null", () => {
        const err = new ApiError(500, "Server error");
        expect(err.details).toBeNull();
    });

    it("is throwable and catchable as an Error", () => {
        expect(() => {
            throw new ApiError(401, "Invalid credentials");
        }).toThrow("Invalid credentials");
    });
});
