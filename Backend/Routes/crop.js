import express from "express";

import {
    verifyToken
} from "../Middleware/authMiddleware.js";

import {
    getCrops,
    selectCropToField,
} from "../Controller/cropController.js";


const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Crops
 *   description: Crop management APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Crop:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 3
 *         name:
 *           type: string
 *           example: Tomato
 *         description:
 *           type: string
 *           nullable: true
 *           example: Summer crop
 *         createdAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /crops/all:
 *   get:
 *     summary: Get all crops
 *     description: Retrieve the full list of available crops.
 *     tags: [Crops]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Crops retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Crops retrieved successfully
 *                 crops:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Crop'
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /fields/{fieldId}/crops/{cropId}:
 *   patch:
 *     summary: Select a crop for a field
 *     description: Assign a crop to a specific field owned by the authenticated user.
 *     tags: [Crops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fieldId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Field ID
 *         example: 1
 *       - in: path
 *         name: cropId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Crop ID
 *         example: 3
 *     responses:
 *       201:
 *         description: Crop selected successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Crop selected successfully
 *                 field:
 *                   $ref: '#/components/schemas/Field'
 *       400:
 *         description: Field ID or Crop ID is required
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 */

router.get("/crops/all", verifyToken, getCrops);
router.patch("/fields/:fieldId/crops/:cropId", verifyToken, selectCropToField);


export default router;
