import express from "express";

import {
    verifyToken
} from "../../Middleware/auth.Middleware.js";

import {
    getAllFields,
    getFieldByName,
    createField,
    updateField,
    deleteField
} from "./field.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Fields
 *   description: Field management APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Field:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         farmId:
 *           type: integer
 *           example: 10
 *         cropId:
 *           type: integer
 *           nullable: true
 *           example: 3
 *         name:
 *           type: string
 *           example: North Field
 *         area:
 *           type: number
 *           format: float
 *           nullable: true
 *           example: 20.5
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     FieldInput:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           example: North Field
 *         area:
 *           type: number
 *           format: float
 *           example: 20.5
 *
 *     FieldResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Field created successfully
 *         field:
 *           $ref: '#/components/schemas/Field'
 */

/**
 * @swagger
 * /farms/{farmId}/fields/all:
 *   get:
 *     summary: Get all fields of a farm
 *     description: Retrieve all fields belonging to a farm owned by the authenticated user.
 *     tags: [Fields]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: farmId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Farm ID
 *         example: 10
 *     responses:
 *       200:
 *         description: Fields retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Fields retrieved successfully
 *                 fields:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Field'
 *                 farmName:
 *                   type: string
 *                   example: My Farm
 *                 crop:
 *                   type: string
 *                   nullable: true
 *                   description: Name of the crop assigned to the first field in the farm
 *                   example: Tomato
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Farm not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /farms/fields/search/{name}:
 *   get:
 *     summary: Search fields by name
 *     description: Search for fields by name across all farms owned by the authenticated user.
 *     tags: [Fields]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Field name
 *         example: North Field
 *     responses:
 *       200:
 *         description: Fields retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Fields retrieved successfully
 *                 fields:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Field'
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /farms/{farmId}/fields/create:
 *   post:
 *     summary: Create a new field
 *     description: Create a field inside a farm owned by the authenticated user.
 *     tags: [Fields]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: farmId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Farm ID
 *         example: 10
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FieldInput'
 *     responses:
 *       201:
 *         description: Field created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FieldResponse'
 *       400:
 *         description: Name is required
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Farm not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /farms/{farmId}/fields/{id}:
 *   put:
 *     summary: Update a field
 *     description: Update a field belonging to a farm owned by the authenticated user.
 *     tags: [Fields]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: farmId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Farm ID
 *         example: 10
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Field ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FieldInput'
 *     responses:
 *       200:
 *         description: Field updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FieldResponse'
 *       400:
 *         description: Name is required
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Field not found or unauthorized
 *       500:
 *         description: Internal server error
 *
 *   delete:
 *     summary: Delete a field
 *     description: Delete a field belonging to a farm owned by the authenticated user.
 *     tags: [Fields]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: farmId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Farm ID
 *         example: 10
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Field ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Field deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FieldResponse'
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Field not found or unauthorized
 *       500:
 *         description: Internal server error
 */

router.get("/farms/:farmId/fields/all", verifyToken, getAllFields);
router.get("/farms/fields/search/:name", verifyToken, getFieldByName);
router.post("/farms/:farmId/fields/create", verifyToken, createField);
router.put("/farms/:farmId/fields/:id", verifyToken, updateField);
router.delete("/farms/:farmId/fields/:id", verifyToken, deleteField);

export default router;
