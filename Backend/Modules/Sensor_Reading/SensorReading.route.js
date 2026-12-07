import { Router } from "express";
import { getFieldReadings, getSensorReadings, readSensor } from "./SensorReading.controller.js";
import { verifyToken } from "../../Middleware/auth.Middleware.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Sensor Readings
 *   description: Ingest and retrieve sensor readings (ESP32 device upload + field/sensor history)
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     ReadingInput:
 *       type: object
 *       required: [sensorId, value, recordedAt]
 *       properties:
 *         sensorId:
 *           type: integer
 *           description: ID of a sensor that belongs to the target device
 *           example: 21
 *         value:
 *           type: number
 *           format: float
 *           example: 28.5
 *         recordedAt:
 *           type: string
 *           format: date-time
 *           description: ISO-8601 timestamp of when the reading was taken
 *           example: "2026-12-07T16:30:00.000Z"
 *
 *     SensorReading:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 501
 *         sensorId:
 *           type: integer
 *           example: 21
 *         value:
 *           type: number
 *           format: float
 *           example: 28.5
 *         recordedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-07T16:30:00.000Z"
 *         receivedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-07T16:30:02.000Z"
 *
 *     FieldReading:
 *       allOf:
 *         - $ref: '#/components/schemas/SensorReading'
 *         - type: object
 *           properties:
 *             sensorType:
 *               type: string
 *               example: temperature
 *             unit:
 *               type: string
 *               nullable: true
 *               example: ℃
 */

/**
 * @swagger
 * /readings/device/{deviceId}:
 *   post:
 *     summary: Post multiple sensor readings from an ESP32 device
 *     description: |
 *       Upload a batch of readings for a device. Each reading must reference a
 *       sensor that belongs to the device and whose status is `ACTIVE`.
 *       The whole request is rejected (400) if any single reading is invalid.
 *     tags: [Sensor Readings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: deviceId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Device ID
 *         example: 5
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [readings]
 *             properties:
 *               readings:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   $ref: '#/components/schemas/ReadingInput'
 *           example:
 *             readings:
 *               - sensorId: 21
 *                 value: 28.5
 *                 recordedAt: "2026-12-07T16:30:00.000Z"
 *     responses:
 *       200:
 *         description: Sensor readings saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Sensor readings saved successfully
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SensorReading'
 *       400:
 *         description: Invalid device ID, empty readings array, invalid reading data, sensor not on device, or sensor not active
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Device not found
 *       500:
 *         description: Internal server error
 */
router.post("/readings/device/:deviceId", verifyToken, readSensor);

/**
 * @swagger
 * /readings/field/{fieldId}:
 *   get:
 *     summary: Get sensor readings by field ID
 *     description: |
 *       Return paginated readings for every sensor currently attached to the
 *       field, newest first. Each reading includes the sensor's `sensorType`
 *       and `unit`.
 *     tags: [Sensor Readings]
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
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number (1-based)
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of records per page (max 100)
 *         example: 20
 *     responses:
 *       200:
 *         description: Field readings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Field readings retrieved successfully
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     readings:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/FieldReading'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Invalid field ID, or invalid pagination parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Not authenticated or invalid token
 *       500:
 *         description: Internal server error
 */
router.get("/readings/field/:fieldId", verifyToken, getFieldReadings);

/**
 * @swagger
 * /readings/{sensorId}:
 *   get:
 *     summary: Get sensor readings by sensor ID
 *     description: Return paginated readings for a single sensor, newest first, together with basic sensor metadata.
 *     tags: [Sensor Readings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sensorId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Sensor ID
 *         example: 21
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number (1-based)
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of records per page (max 100)
 *         example: 20
 *     responses:
 *       200:
 *         description: Sensor readings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Sensor readings retrieved successfully
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     sensor:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 21
 *                         sensorType:
 *                           type: string
 *                           example: temperature
 *                         unit:
 *                           type: string
 *                           nullable: true
 *                           example: ℃
 *                     readings:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/SensorReading'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Invalid sensor ID, or invalid pagination parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Not authenticated or invalid token
 *       404:
 *         description: Sensor not found
 *       500:
 *         description: Internal server error
 */
router.get("/readings/:sensorId", verifyToken, getSensorReadings);

export default router;
