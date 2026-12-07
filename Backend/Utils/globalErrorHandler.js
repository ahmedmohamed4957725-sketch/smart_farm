import ApiError from "./ApiError.js";

const isProduction = () => process.env.NODE_ENV === "production";

// Detect known Prisma 8 request errors (e.g. P2002, P2025, ...).
const isPrismaError = (err) =>
    Boolean(err) &&
    (err.name === "PrismaClientKnownRequestError" ||
        err.name === "PrismaClientUnknownRequestError" ||
        (typeof err.code === "string" && /^P\d{4}$/.test(err.code)));

/**
 * Centralized Express error-handling middleware.
 * Must be registered AFTER all routes.
 *
 * Behaviour:
 *  - ApiError          -> original status code + message (+ optional details).
 *  - Non-operational   -> 500. The real message is kept in development and
 *                         replaced with a generic message in production so
 *                         internals are never leaked.
 */
export const globalErrorHandler = (err, req, res, next) => {
    // If the response already started, let Express close it.
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = 500;
    let message = "Internal server error";
    let details = null;
    let isOperational = false;

    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        message = err.message;
        details = err.details;
        isOperational = err.isOperational;
    } else if (
        typeof err?.statusCode === "number" &&
        err.statusCode >= 400 &&
        err.statusCode < 600
    ) {
        statusCode = err.statusCode;
        message = err.message || "Error";
        isOperational = err.isOperational === true;
    }

    // Unexpected (non-operational) server errors must not leak internals in production.
    if (!isOperational && statusCode >= 500) {
        message = isProduction()
            ? "Internal server error"
            : (err?.message || "Internal server error");
    }

    if (statusCode >= 500) {
        if (isPrismaError(err)) {
            console.error("Database error:", err.code, err.message);
        } else {
            console.error("Unhandled error:", err);
        }

        if (err?.stack) {
            console.error(err.stack);
        }
    }

    const payload = { message };

    if (details && typeof details === "object" && !Array.isArray(details)) {
        Object.assign(payload, details);
    }

    return res.status(statusCode).json(payload);
};

export default globalErrorHandler;
