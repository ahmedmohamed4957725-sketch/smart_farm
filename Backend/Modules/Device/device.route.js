import express from "express";

import {
    verifyToken
} from "../../Middleware/auth.Middleware.js";


import {
    getDeviceofFaild,
    registerDevice,
    connectDevice,
    disconnectDevice
} from "./device.controller.js";
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Devices
 *   description: Device and sensor management APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Device:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 5
 *         deviceUid:
 *           type: string
 *           example: ESP32-001
 *         name:
 *           type: string
 *           nullable: true
 *           example: Field Station 1
 *         status:
 *           type: string
 *           example: offline
 *         lastSeenAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     Sensor:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 12
 *         deviceId:
 *           type: integer
 *           example: 5
 *         fieldId:
 *           type: integer
 *           nullable: true
 *           example: 1
 *         sensorType:
 *           type: string
 *           example: temperature
 *         unit:
 *           type: string
 *           nullable: true
 *           example: ℃
 *         hardwareModel:
 *           type: string
 *           nullable: true
 *           example: DHT11
 *         channelKey:
 *           type: string
 *           nullable: true
 *           example: temperature
 *         status:
 *           type: string
 *           example: active
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     DeviceField:
 *       type: object
 *       properties:
 *         deviceId:
 *           type: integer
 *           example: 5
 *         fieldId:
 *           type: integer
 *           example: 1
 *         assignedAt:
 *           type: string
 *           format: date-time
 *
 *     RegisterDeviceInput:
 *       type: object
 *       required:
 *         - device_uid
 *         - name
 *       properties:
 *         device_uid:
 *           type: string
 *           example: ESP32-001
 *         name:
 *           type: string
 *           example: Field Station 1
 *
 *     ConnectDeviceInput:
 *       type: object
 *       required:
 *         - device_uid
 *       properties:
 *         device_uid:
 *           type: string
 *           example: ESP32-001
 */

/**
 * @swagger
 * /field/{fieldId}/getdevice:
 *   get:
 *     summary: Get devices of a field
 *     description: Retrieve the field details together with its connected devices and sensors.
 *     tags: [Devices]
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
 *     responses:
 *       200:
 *         description: Field devices retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 field:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: North Field
 *                     farmId:
 *                       type: integer
 *                       example: 10
 *                     userId:
 *                       type: integer
 *                       example: 2
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                 farm:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 10
 *                     name:
 *                       type: string
 *                       example: My Farm
 *                     userId:
 *                       type: integer
 *                       example: 2
 *                 deviceFields:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/DeviceField'
 *       400:
 *         description: Field ID is required
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Field not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /device/registerdevice:
 *   post:
 *     summary: Register a new device
 *     description: Create a device along with its default sensors.
 *     tags: [Devices]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterDeviceInput'
 *     responses:
 *       201:
 *         description: Device registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Device registered successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     device:
 *                       $ref: '#/components/schemas/Device'
 *                     sensors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Sensor'
 *       400:
 *         description: All fields are required
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /field/{fieldId}/connectdevice:
 *   post:
 *     summary: Connect a device to a field
 *     description: Link a registered device to a field owned by the authenticated user.
 *     tags: [Devices]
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConnectDeviceInput'
 *     responses:
 *       200:
 *         description: Device connected successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Device connected successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     device:
 *                       $ref: '#/components/schemas/Device'
 *                     field:
 *                       $ref: '#/components/schemas/Field'
 *                     connection:
 *                       $ref: '#/components/schemas/DeviceField'
 *                     sensors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Sensor'
 *       400:
 *         description: Device UID is required
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Device or field not found
 *       409:
 *         description: Device is already connected to this field
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /field/{fieldId}/device/{deviceId}/disconnectdevice:
 *   delete:
 *     summary: Disconnect a device from a field
 *     description: Remove the link between a device and a field owned by the authenticated user.
 *     tags: [Devices]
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
 *         name: deviceId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Device ID
 *         example: 5
 *     responses:
 *       200:
 *         description: Device disconnected successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Device disconnected successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     device:
 *                       $ref: '#/components/schemas/Device'
 *                     field:
 *                       $ref: '#/components/schemas/Field'
 *                     connection:
 *                       $ref: '#/components/schemas/DeviceField'
 *                     sensors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Sensor'
 *       400:
 *         description: Device ID or Field ID is required
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Device or field not found
 *       409:
 *         description: Device is not connected to this field
 *       500:
 *         description: Internal server error
 */

router.get("/field/:fieldId/getdevice", verifyToken, getDeviceofFaild);
router.post("/device/registerdevice", verifyToken, registerDevice);
router.post("/field/:fieldId/connectdevice", verifyToken, connectDevice);
router.delete("/field/:fieldId/device/:deviceId/disconnectdevice", verifyToken, disconnectDevice);

export default router;
