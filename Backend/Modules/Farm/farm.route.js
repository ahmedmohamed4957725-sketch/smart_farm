import express from "express";

import {
    verifyToken
} from "../../Middleware/auth.Middleware.js";


import {
    getAllFarms,
    createFarm,
    updateFarm,
    deleteFarm,
    getFarmByName
} from "./farm.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Farms
 *   description: Farm management APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Farm:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         userId:
 *           type: integer
 *           example: 10
 *         name:
 *           type: string
 *           example: My Farm
 *         location:
 *           type: string
 *           nullable: true
 *           example: Suez, Egypt
 *         area:
 *           type: number
 *           format: float
 *           nullable: true
 *           example: 150.5
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     FarmInput:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           example: My Farm
 *         location:
 *           type: string
 *           example: Suez, Egypt
 *         area:
 *           type: number
 *           format: float
 *           example: 150.5
 *
 *     FarmResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Farm retrieved successfully
 *         farm:
 *           $ref: '#/components/schemas/Farm'
 *
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /farms/all:
 *   get:
 *     summary: Get all user's farms
 *     description: Retrieve all farms belonging to the authenticated user.
 *     tags: [Farms]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Farms retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Farms retrieved successfully
 *                 farms:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Farm'
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /farms/create:
 *   post:
 *     summary: Create a new farm
 *     description: Create a farm for the authenticated user.
 *     tags: [Farms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FarmInput'
 *     responses:
 *       201:
 *         description: Farm created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FarmResponse'
 *       400:
 *         description: Name is required
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /farms/{name}:
 *   get:
 *     summary: Get farm by name
 *     description: Retrieve a specific farm by name belonging to the authenticated user.
 *     tags: [Farms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Farm name
 *         example: My Farm
 *     responses:
 *       200:
 *         description: Farm retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FarmResponse'
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Farm not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /farms/{farmId}:
 *   put:
 *     summary: Update a farm
 *     description: Update a farm belonging to the authenticated user.
 *     tags: [Farms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: farmId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Farm ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FarmInput'
 *     responses:
 *       200:
 *         description: Farm updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FarmResponse'
 *       400:
 *         description: Name is required
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 *
 *   delete:
 *     summary: Delete a farm
 *     description: Delete a farm belonging to the authenticated user.
 *     tags: [Farms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: farmId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Farm ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Farm deleted successfully
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Farm not found or unauthorized
 *       500:
 *         description: Internal server error
 */

router.get("/farms/all", verifyToken, getAllFarms);
router.post("/farms/create", verifyToken, createFarm);
router.put("/farms/:farmId", verifyToken, updateFarm);
router.delete("/farms/:farmId", verifyToken, deleteFarm);
router.get("/farms/:name", verifyToken, getFarmByName);
export default router;