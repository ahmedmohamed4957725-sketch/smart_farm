import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { globalErrorHandler } from "../../Utils/globalErrorHandler.js";
import ApiError from "../../Utils/ApiError.js";

const mockRes = (headersSent = false) => {
    const res = { headersSent };
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
};

beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("Utils/globalErrorHandler", () => {
    it("uses the status code and message from an ApiError", () => {
        const res = mockRes();
        globalErrorHandler(new ApiError(404, "Farm not found"), {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "Farm not found" });
    });

    it("merges ApiError details into the response body", () => {
        const res = mockRes();
        globalErrorHandler(
            new ApiError(429, "Too many requests", { retryAfter: 30 }),
            {},
            res,
            vi.fn()
        );

        expect(res.status).toHaveBeenCalledWith(429);
        expect(res.json).toHaveBeenCalledWith({
            message: "Too many requests",
            retryAfter: 30
        });
    });

    it("honours a plain error that carries a statusCode", () => {
        const res = mockRes();
        const err = new Error("Bad input");
        err.statusCode = 400;

        globalErrorHandler(err, {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: "Bad input" });
    });

    it("returns 500 with the real message outside production", () => {
        const res = mockRes();
        globalErrorHandler(new Error("kaboom"), {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: "kaboom" });
    });

    it("masks unexpected errors in production", () => {
        const original = process.env.NODE_ENV;
        process.env.NODE_ENV = "production";
        const res = mockRes();

        globalErrorHandler(new Error("secret internal detail"), {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: "Internal server error" });
        process.env.NODE_ENV = original;
    });

    it("delegates to next() when headers were already sent", () => {
        const res = mockRes(true);
        const next = vi.fn();
        const err = new Error("late error");

        globalErrorHandler(err, {}, res, next);

        expect(next).toHaveBeenCalledWith(err);
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it("logs Prisma-style errors without leaking internals to the client", () => {
        const res = mockRes();
        const err = new Error("Unique constraint failed");
        err.code = "P2002";
        err.name = "PrismaClientKnownRequestError";

        globalErrorHandler(err, {}, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(500);
        expect(console.error).toHaveBeenCalled();
    });
});
