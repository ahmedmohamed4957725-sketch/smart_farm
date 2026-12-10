
import { Router } from "express";
import {verifyToken} from "../../Middleware/auth.Middleware.js";
import uploadImage from "../../Middleware/uploadImage.Middleware.js";
import processImage from "../../Middleware/processImage.Middleware.js";
import { createDetection, getDetectionById, receiveAiResult } from "./disease.controller.js";
import verifyAiCallback from "../../Middleware/aiCallback.Middleware.js";
import validateAiResult from "./diseaseDetection.validation.js";


const router = Router();

/**
 * @swagger
 * /api/DiseaseDetection:
 *   post:
 *     summary: Start a plant disease detection
 *     tags: [Disease Detection]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               fieldId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Detection created successfully
 *       400:
 *         description: Invalid image
 *       401:
 *         description: Unauthorized
 */
router.post("/DiseaseDetection", verifyToken, uploadImage.single("image"), processImage, createDetection);

/**
 * @swagger
 * /DiseaseDetection/{id}:
 *   get:
 *     summary: Get disease detection by ID
 *     tags: [Disease Detection]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Disease detection ID
 *     responses:
 *       200:
 *         description: Disease detection retrieved successfully
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Disease detection not found
 *       500:
 *         description: Internal server error
 */
router.get("/DiseaseDetection/:id", verifyToken, getDetectionById);

/**
 * @swagger
 * /DiseaseDetection/result:
 *   post:
 *     summary: Receive AI analysis result
 *     description: Receives the disease detection result from the AI service and saves it in the database.
 *     tags: [Disease Detection]
 *     parameters:
 *       - in: header
 *         name: x-ai-secret
 *         required: true
 *         schema:
 *           type: string
 *         description: AI callback authentication secret (adjust to match verifyAiCallback middleware)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - status
 *             properties:
 *               id:
 *                 type: integer
 *                 example: 15
 *               status:
 *                 type: string
 *                 enum: [COMPLETED, FAILED]
 *                 example: COMPLETED
 *               diseaseName:
 *                 type: string
 *                 example: Early Blight
 *               confidence:
 *                 type: number
 *                 example: 0.95
 *               modelVersion:
 *                 type: string
 *                 example: "1.0"
 *               result:
 *                 type: object
 *                 example:
 *                   description: Disease detected
 *                   recommendation: Remove infected leaves
 *     responses:
 *       200:
 *         description: AI result saved successfully
 *       400:
 *         description: Invalid AI result
 *       401:
 *         description: Invalid AI callback authentication
 *       404:
 *         description: No pending detection found
 *       500:
 *         description: Internal server error
 */
router.post("/DiseaseDetection/result",verifyAiCallback,validateAiResult,receiveAiResult);
export default router;
