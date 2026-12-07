
import { db } from "../../src/prisma/db.ts";
import { asyncHandler } from "../../Utils/asyncHandler.js";
import ApiError from "../../Utils/ApiError.js";
import { sendResponse } from "../../Utils/responseHandler.js";

const getUserFarm = async (farmId, userId) => {
    return await db.orm.public.Farm
        .where({
            id: farmId,
            userId: userId
        })
        .first();
};


export const getAllFields = asyncHandler(async (req, res) => {
    const { farmId } = req.params;
    const userId = req.user.id;

    const farm = await getUserFarm(farmId, userId);

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    const allFields = await db.orm.public.Field
        .where({
            farmId: farmId,
        })
        .all();
        const crop = await db.orm.public.Crop
            .where({
                id: allFields[0].cropId
            })
            .first();

    return sendResponse(res, 200, "Fields retrieved successfully", {
        fields: allFields,
        farmName: farm.name,
        crop: crop.name
    });
});



export const getFieldByName = asyncHandler(async (req, res) => {
    const { name } = req.params;
    const userId = req.user.id;

    // Get all user's farms
    const farms = await db.orm.public.Farm
        .where({
            userId: userId
        })
        .all();

    if (farms.length === 0) {
        return sendResponse(res, 200, "No fields found", {
            fields: []
        });
    }

    // Search fields in all user's farms
    const fields = [];

    for (const farm of farms) {
        const farmFields = await db.orm.public.Field
            .where({
                farmId: farm.id,
                name: name
            })
            .all();

        fields.push(...farmFields);
    }

    return sendResponse(res, 200, "Fields retrieved successfully", {
        fields: fields
    });
});


export const createField = asyncHandler(async (req, res) => {
    const { farmId } = req.params;
    const { name, area } = req.body;
    const userId = req.user.id;

    if (!name) {
        throw new ApiError(400, "Name is required");
    }

    const farm = await getUserFarm(farmId, userId);

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    const newField = await db.orm.public.Field.create({
        farmId: farmId,
        name,
        area
    });

    return sendResponse(res, 201, "Field created successfully", {
        field: newField
    });
});


export const deleteField = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    const field = await db.orm.public.Field
        .where({
            id: id
        })
        .first();

    if (!field) {
        throw new ApiError(404, "Field not found");
    }

    const farm = await getUserFarm(field.farmId, userId);

    if (!farm) {
        throw new ApiError(404, "Field not found");
    }

    const deletedField = await db.orm.public.Field
        .where({
            id: id
        })
        .delete();

    return sendResponse(res, 200, "Field deleted successfully", {
        field: deletedField
    });
});


export const updateField = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, area } = req.body;
    const userId = req.user.id;

    if (!name) {
        throw new ApiError(400, "Name is required");
    }

    const field = await db.orm.public.Field
        .where({
            id: id
        })
        .first();

    if (!field) {
        throw new ApiError(404, "Field not found");
    }

    const farm = await getUserFarm(field.farmId, userId);

    if (!farm) {
        throw new ApiError(404, "Field not found");
    }

    const updatedField = await db.orm.public.Field
        .where({
            id: id
        })
        .update({
            name,
            area
        });

    return sendResponse(res, 200, "Field updated successfully", {
        field: updatedField
    });
});
