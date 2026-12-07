import express from 'express';

import { verifyToken } from "../../Middleware/auth.Middleware.js";
import { checkRole } from "../../Middleware/role.Middleware.js";

import {
    createAdmin,
    getAllUsers,
    getAllFarms,
    getAllFields,
} from "./admin.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin management APIs (requires ADMIN role)
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AdminInput:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *         - role
 *       properties:
 *         name:
 *           type: string
 *           example: Sara Ali
 *         email:
 *           type: string
 *           format: email
 *           example: sara.admin@example.com
 *         password:
 *           type: string
 *           format: password
 *           example: Password123
 *         role:
 *           type: string
 *           enum: [ADMIN, USER]
 *           example: ADMIN
 *
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "1"
 *         name:
 *           type: string
 *           example: Sara Ali
 *         email:
 *           type: string
 *           example: sara.admin@example.com
 *         role:
 *           type: string
 *           nullable: true
 *           example: ADMIN
 */

/**
 * @swagger
 * /admin/createadmin:
 *   post:
 *     summary: Create a new admin
 *     description: Create a new user with a role. Requires ADMIN role.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminInput'
 *     responses:
 *       201:
 *         description: Admin created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Admin created successfully
 *                 admin:
 *                   $ref: '#/components/schemas/User'
 *                 accessToken:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       400:
 *         description: All fields are required or email already exists
 *       401:
 *         description: Not authenticated or invalid token
 *       403:
 *         description: Forbidden, ADMIN role required
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /admin/users/all:
 *   get:
 *     summary: Get all users
 *     description: Retrieve the full list of users. Requires ADMIN role.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Users retrieved successfully
 *                 users:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 userCount:
 *                   type: integer
 *                   example: 12
 *       401:
 *         description: Not authenticated or invalid token
 *       403:
 *         description: Forbidden, ADMIN role required
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /admin/farms/all:
 *   get:
 *     summary: Get all farms
 *     description: Retrieve the full list of farms. Requires ADMIN role.
 *     tags: [Admin]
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
 *       403:
 *         description: Forbidden, ADMIN role required
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /admin/fields/all:
 *   get:
 *     summary: Get all fields
 *     description: Retrieve the full list of fields. Requires ADMIN role.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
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
 *       403:
 *         description: Forbidden, ADMIN role required
 *       500:
 *         description: Internal server error
 */

router.post("/admin/createadmin", verifyToken,checkRole("ADMIN"), createAdmin);
router.get("/admin/users/all", verifyToken, checkRole("ADMIN"), getAllUsers);
router.get("/admin/farms/all", verifyToken, checkRole("ADMIN"), getAllFarms);
router.get("/admin/fields/all", verifyToken, checkRole("ADMIN"), getAllFields);

export default router;
