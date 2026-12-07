export default class ApiError extends Error {
    constructor(statusCode, message, details = null, isOperational = true) {
        super(message);

        this.name = "ApiError";
        this.statusCode = statusCode;
        this.details = details;
        this.isOperational = isOperational;

        if (typeof Error.captureStackTrace === "function") {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
