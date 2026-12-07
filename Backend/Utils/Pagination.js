import ApiError from "./ApiError.js";

export const getPagination = (query) => {
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 20);

    if (
        !Number.isInteger(page) || page < 1 ||
        !Number.isInteger(limit) || limit < 1 || limit > 100
    ) {
        throw new ApiError(400, "Invalid pagination parameters");
    }

    return {
        page,
        limit,
        offset: (page - 1) * limit,
    };
};
