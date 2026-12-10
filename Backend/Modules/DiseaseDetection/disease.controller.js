
import { asyncHandler } from "../../Utils/asyncHandler.js";
import { sendResponse } from "../../Utils/responseHandler.js";
import { createDiseaseDetection, getDiseaseDetectionById, saveAiResult } from "./disease.service.js";

export const createDetection = asyncHandler(async (req, res) => {
    const detection = await createDiseaseDetection({
        userId: req.user.id,
        fieldId: req.body.fieldId,
        processedImage: req.processedImage,
    });

    return sendResponse(res, 201, "Disease detection started successfully", {
        detection: {
            id: detection.id,
            fieldId: detection.fieldId,
            imagePath: detection.imagePath,
            status: detection.status,
            createdAt: detection.createdAt,
        },
    });
});


export const getDetectionById = asyncHandler(async (req, res) => {
    const detectionId = Number(req.params.id);

    if (!Number.isSafeInteger(detectionId) || detectionId <= 0) {
        return sendResponse(res, 400, "Invalid detection ID");
    }

    const detection = await getDiseaseDetectionById({
        detectionId,
        userId: req.user.id,
    });

    if (!detection) {
        return sendResponse(res, 404, "Detection not found");
    }

    return sendResponse(res, 200, "Detection retrieved successfully", {
        detection,
    });
});


export const receiveAiResult = asyncHandler(async (req, res) => {
    const {
        id,
        status,
        diseaseName,
        confidence,
        modelVersion,
        result,
    } = req.body;

    const detection = await saveAiResult({
        detectionId: id,
        status : status.toUpperCase(),
        diseaseName: diseaseName?.trim(),
        confidence: Number(confidence),
        modelVersion: modelVersion?.trim(),
        result: result,
    });

    if (!detection) {
        return sendResponse(
            res,
            404,
            "No pending detection found"
        );
    }

    return sendResponse(res, 200, "AI result saved successfully", {
        detection: {
            id: detection.id,
            status: detection.status,
            diseaseName: detection.diseaseName,
            confidence: detection.confidence,
            modelVersion: detection.modelVersion,
            result: detection.aiResult,
            updatedAt: detection.updatedAt,
        },
    });
});