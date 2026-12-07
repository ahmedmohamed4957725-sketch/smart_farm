/**
 * Standardized success response helper.
 *
 * Merges `data` at the top level next to `message` so existing response
 * structures (e.g. { message, farm } or { message, data: {...} }) are preserved.
 * Passing `null` for `message` omits it (used for the few handlers that return
 * a body without a `message` field).
 */
export const sendResponse = (res, statusCode, message, data = null) => {
    const payload = {};

    if (message !== undefined && message !== null) {
        payload.message = message;
    }

    if (data && typeof data === "object" && !Array.isArray(data)) {
        Object.assign(payload, data);
    }

    return res.status(statusCode).json(payload);
};

export default sendResponse;
