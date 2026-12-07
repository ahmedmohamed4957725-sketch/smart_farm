import { db } from "../../src/prisma/db.ts";
import { asyncHandler } from "../../Utils/asyncHandler.js";
import ApiError from "../../Utils/ApiError.js";
import { sendResponse } from "../../Utils/responseHandler.js";

export const getAllFarms = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const allFarms = await db.orm.public.Farm
        .where({
            userId: userId
        })
        .all();

    return sendResponse(res, 200, "Farms retrieved successfully", {
        farms: allFarms
    });
});

export const getFarmByName = asyncHandler(async (req, res) => {
    const { name } = req.params;

    const farm = await db.orm.public.Farm
        .where({
            userId: req.user.id,
            name: name
        })
        .first();

    if (!farm) {
        throw new ApiError(404, "Farm not found");
    }

    return sendResponse(res, 200, "Farm retrieved successfully", {
        farm: farm
    });
});


export const createFarm = asyncHandler(async (req, res) => {
    if (!req.body.name) {
        throw new ApiError(400, "Name is required");
    }

    const { name, location, area } = req.body;
    const userId = req.user.id;

    const newFarm = await db.orm.public.Farm.create({
        userId: userId,
        name,
        location,
        area
    });

    return sendResponse(res, 201, "Farm created successfully", {
        farm: newFarm
    });
});


export const updateFarm = asyncHandler(async (req, res) => {
    const { farmId } = req.params;
    const { name, location, area } = req.body;

    if (!name) {
        throw new ApiError(400, "Name is required");
    }

    const updatedFarm = await db.orm.public.Farm.where({
        id: farmId,
        userId: req.user.id
    }).update({
        name,
        location,
        area
    })

    return sendResponse(res, 200, "Farm updated successfully", {
        farm: updatedFarm
    });
});


export const deleteFarm = asyncHandler(async (req, res) => {
    const { farmId } = req.params;

    const deletedFarm = await db.orm.public.Farm.where({
        id: farmId,
        userId: req.user.id
    }).delete();

    if (!deletedFarm) {
        throw new ApiError(404, "Farm not found or you are not authorized to delete it");
    }

    return sendResponse(res, 200, "Farm deleted successfully", {
        farm: deletedFarm
    });
});
