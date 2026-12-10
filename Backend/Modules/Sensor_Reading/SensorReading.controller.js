
import { db } from "../../src/prisma/db.ts";
import ApiError from "../../Utils/ApiError.js";
import { sendResponse } from "../../Utils/responseHandler.js";
import asyncHandler from "../../Utils/asyncHandler.js";
import { getPagination } from "../../Utils/Pagination.js";


//get sensor reading of device
export const readSensor = asyncHandler(async (req, res) => {
    const { deviceId } = req.params;
    const { readings } = req.body;

    // 1. Validate request
    const parsedDeviceId = Number(deviceId);

    if (!Number.isInteger(parsedDeviceId) || parsedDeviceId <= 0) {
        throw new ApiError(400, "Invalid device ID");
    }

    if (!Array.isArray(readings) || readings.length === 0) {
        throw new ApiError(400, "Readings must be a non-empty array");
    }

    // 2. Find device
    const device = await db.orm.public.Devices
        .where({ id: parsedDeviceId })
        .first();

    if (!device) {
        throw new ApiError(404, "Device not found");
    }

    // 3. Get device sensors
    const sensors = await db.orm.public.Sensors
        .where({ deviceId: device.id })
        .all();

    const sensorMap = new Map(
        sensors.map(sensor => [sensor.id, sensor])
    );

    // 4. Validate readings
    const preparedReadings = readings.map(reading => {
        const { sensorId, value , recordedAt } = reading;

        if (
            !Number.isInteger(sensorId) ||
            !Number.isFinite(value) ||
            typeof recordedAt !== "string" ||
            Number.isNaN(Date.parse(recordedAt))
        ) {
            throw new ApiError(400, "Invalid sensor reading data");
        }

        const sensor = sensorMap.get(sensorId);

        if (!sensor) {
            throw new ApiError(
                400,
                `Sensor ${sensorId} does not belong to this device`
            );
        }

        if (sensor.status !== "ACTIVE") {
            throw new ApiError(
                400,
                `Sensor ${sensorId} is not active`
            );
        }

        return {
            sensorId: sensor.id,
            value,
            recordedAt:  Temporal.Instant.from(recordedAt)
        };
    });

    // 5. Save readings
    const savedReadings = await Promise.all(
        preparedReadings.map(reading =>
            db.orm.public.SensorReadings.create(reading)
        )
    );

    // 6. Response
    sendResponse(
        res,
        200,
        "Sensor readings saved successfully",
        {
            success: true,
            data: savedReadings,
        }
    );
});



//get sensor reading of field
export const getFieldReadings = asyncHandler(async (req, res) => {
    const fieldId = Number(req.params.fieldId);
    const { page, limit, offset } = getPagination(req.query);

    if (!Number.isInteger(fieldId) || fieldId <= 0) {
        throw new ApiError(400, "Invalid field ID");
    }

    // 1. Get field sensors
    const sensors = await db.orm.public.Sensors
        .where({ fieldId })
        .all();

    const sensorIds = sensors.map(sensor => sensor.id);

    // 2. Get readings and total count
    let readings = [];
    let totalRecords = 0;

    if (sensorIds.length > 0) {
        const filter = (r) => r.sensorId.in(sensorIds);

        [readings, totalRecords] = await Promise.all([
            db.orm.public.SensorReadings
                .where(filter)
                .orderBy([
                    (r) => r.recordedAt.desc(),
                    (r) => r.id.desc(),
                ])
                .limit(limit)
                .offset(offset)
                .all(),

            db.orm.public.SensorReadings
                .where(filter)
                .aggregate(agg => ({
                    total: agg.count(),
                }))
                .then(result => result.total),
        ]);
    }

    // 3. Attach sensor information
    const sensorMap = new Map(
        sensors.map(sensor => [sensor.id, sensor])
    );

    const data = readings.map(reading => {
        const sensor = sensorMap.get(reading.sensorId);

        return {
            ...reading,
            sensorType: sensor.sensorType,
            unit: sensor.unit,
        };
    });

    const totalPages = Math.ceil(totalRecords / limit);

    sendResponse(
        res,
        200,
        "Field readings retrieved successfully",
        {
            success: true,
            data: {
                readings: data,
                pagination: {
                    currentPage: page,
                    limit,
                    totalRecords,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1,
                },
            },
        }
    );
});

// GET readings by Sensor ID
export const getSensorReadings = asyncHandler(async (req, res) => {
    const sensorId = Number(req.params.sensorId);
    const { page, limit, offset } = getPagination(req.query);

    if (!Number.isInteger(sensorId) || sensorId <= 0) {
        throw new ApiError(400, "Invalid sensor ID");
    }

    // 1. Find sensor
    const sensor = await db.orm.public.Sensors
        .where({ id: sensorId })
        .first();

    if (!sensor) {
        throw new ApiError(404, "Sensor not found");
    }

    // 2. Get readings and total count
    const [readings, countResult] = await Promise.all([
        db.orm.public.SensorReadings
            .where({ sensorId })
            .orderBy([
                (r) => r.recordedAt.desc(),
                (r) => r.id.desc(),
            ])
            .limit(limit)
            .offset(offset)
            .all(),

        db.orm.public.SensorReadings
            .where({ sensorId })
            .aggregate(agg => ({
                total: agg.count(),
            })),
    ]);

    const totalRecords = countResult.total;
    const totalPages = Math.ceil(totalRecords / limit);

    // 3. Response
    sendResponse(
        res,
        200,
        "Sensor readings retrieved successfully",
        {
            success: true,
            data: {
                sensor: {
                    id: sensor.id,
                    sensorType: sensor.sensorType,
                    unit: sensor.unit,
                },
                readings,
                pagination: {
                    currentPage: page,
                    limit,
                    totalRecords,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1,
                },
            },
        }
    );
});