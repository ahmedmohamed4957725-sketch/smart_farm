import { db } from "../../src/prisma/db.ts";
import cloudinary from "../../Config/cloudinary.js";
import ApiError from "../../Utils/ApiError.js";

export const uploadDiseaseImage = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "smart-farm/disease-detections",
                resource_type: "image",
                format: "jpg",
            },
            (error, result) => {
                if (error) return reject(error);

                resolve({
                    imagePath: result.secure_url,
                    imagePublicId: result.public_id,
                });
            }
        );

        stream.end(buffer);
    });
};

// Keep your existing uploadDiseaseImage function.

export const createDiseaseDetection = async ({
    userId,
    fieldId,
    processedImage,
}) => {
    const uploadedImage = await uploadDiseaseImage(processedImage.buffer);

    try {
        const detection = await db.orm.public.DiseaseDetections.create({
                userId,
                fieldId: fieldId ?? null,
                imagePath: uploadedImage.imagePath,
                imagePublicId: uploadedImage.imagePublicId,
                status: "PENDING",
        });

        return detection;
    } catch (error) {
        await cloudinary.uploader
            .destroy(uploadedImage.imagePublicId)
            .catch(() => { });

        throw error;
    }
};



export const getDiseaseDetectionById = async ({ detectionId, userId }) => {
    return await db.orm.public.DiseaseDetections
        .where((d) => d.id.eq(detectionId))
        .where((d) => d.userId.eq(userId))
        .select(
            "id",
            "fieldId",
            "imagePath",
            "diseaseName",
            "confidence",
            "status",
            "aiResult",
            "modelVersion",
            "createdAt",
            "updatedAt"
        )
        .first();
};


export const getDiseaseDetectionHistory = async ({
    userId,
    page,
    limit,
}) => {
    const offset = (page - 1) * limit;

    const detections = await db.orm.public.DiseaseDetections
        .where((d) => d.userId.eq(userId))
        .orderBy("createdAt", "desc")
        .limit(limit)
        .offset(offset)
        .select(
            "id",
            "fieldId",
            "imagePath",
            "diseaseName",
            "confidence",
            "status",
            "modelVersion",
            "createdAt"
        )
        .all();

    return detections;
};

export const saveAiResult = async ({
    detectionId,
    status,
    diseaseName,
    confidence,
    modelVersion,
    result,    
}) => {
    const updatedDetection = await db.orm.public.DiseaseDetections
        .where((d) => d.id.eq(detectionId))
        .where((d) => d.status.eq("PENDING"))
        .update({
            status,
            diseaseName: status === "COMPLETED" ? diseaseName.trim() : null,
            confidence: status === "COMPLETED" ? confidence : null,
            modelVersion: modelVersion ?? null,
            aiResult: result ?? null,
            updatedAt: Temporal.Now.instant(),
        });

    return updatedDetection;
};