import { db } from "../../src/prisma/db.ts";
import { checkRole } from "../../Middleware/role.Middleware.js";
import { asyncHandler } from "../../Utils/asyncHandler.js";
import ApiError from "../../Utils/ApiError.js";
import { sendResponse } from "../../Utils/responseHandler.js";


export const getCrops = asyncHandler(async (req, res) => {
    const crops = await db.orm.public.Crop
        .all();

    return sendResponse(res, 200, "Crops retrieved successfully", {
        crops: crops
    });
});

// select crop to field
export const selectCropToField = asyncHandler(async (req, res) => {
    const { fieldId, cropId } = req.params;

    if (!cropId) {
        throw new ApiError(400, "Crop ID is required");
    }
    if (!fieldId) {
        throw new ApiError(400, "Field ID is required");
    }

    await db.orm.public.Field
        .where({
            id: fieldId
        })
        .update({
            cropId: cropId
        });

    const updatedField = await db.orm.public.Field
        .where({
            id: fieldId
        })
        .first();

    return sendResponse(res, 201, "Crop selected successfully", {
        field: updatedField
    });
});
