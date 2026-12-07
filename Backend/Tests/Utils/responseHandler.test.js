import { describe, it, expect, vi } from "vitest";
import { sendResponse } from "../../Utils/responseHandler.js";

const mockRes = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
};

describe("Utils/responseHandler", () => {
    it("merges object data into the top level (no nesting)", () => {
        const res = mockRes();
        const farm = { id: 1, name: "My Farm" };

        sendResponse(res, 200, "Farm retrieved successfully", { farm });

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            message: "Farm retrieved successfully",
            farm
        });
    });

    it("supports responses without data", () => {
        const res = mockRes();

        sendResponse(res, 200, "Logged out successfully");

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ message: "Logged out successfully" });
    });

    it("omits the message field when message is null", () => {
        const res = mockRes();

        sendResponse(res, 200, null, null);

        expect(res.json).toHaveBeenCalledWith({});
    });

    it("does not merge array data (arrays are not spread into the payload)", () => {
        const res = mockRes();

        sendResponse(res, 200, "List retrieved", [1, 2, 3]);

        expect(res.json).toHaveBeenCalledWith({ message: "List retrieved" });
    });

    it("returns the response object for chaining", () => {
        const res = mockRes();
        const returned = sendResponse(res, 201, "Created", { id: 1 });
        expect(returned).toBe(res);
    });
});
