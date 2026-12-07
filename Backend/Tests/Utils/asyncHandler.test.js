import { describe, it, expect, vi } from "vitest";
import { asyncHandler } from "../../Utils/asyncHandler.js";

describe("Utils/asyncHandler", () => {
    it("forwards asynchronous rejections to next()", async () => {
        const error = new Error("async boom");
        const wrapped = asyncHandler(async () => {
            throw error;
        });
        const next = vi.fn();

        await wrapped({}, {}, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith(error);
    });

    it("resolves successful handlers and does not call next()", async () => {
        const handler = vi.fn(async (req, res) => {
            res.body = { ok: true };
        });
        const wrapped = asyncHandler(handler);
        const next = vi.fn();
        const res = {};

        await wrapped({}, res, next);

        expect(handler).toHaveBeenCalledTimes(1);
        expect(next).not.toHaveBeenCalled();
        expect(res.body).toEqual({ ok: true });
    });

    it("passes req, res and next straight through to the handler", async () => {
        const handler = vi.fn(async () => {});
        const wrapped = asyncHandler(handler);
        const req = { user: { id: 1 } };
        const res = {};
        const next = vi.fn();

        await wrapped(req, res, next);

        expect(handler).toHaveBeenCalledWith(req, res, next);
    });

    it("propagates synchronous throws to the caller (Express 5 catches them)", () => {
        const error = new Error("sync boom");
        const wrapped = asyncHandler(() => {
            throw error;
        });

        expect(() => wrapped({}, {}, vi.fn())).toThrow(error);
    });
});
