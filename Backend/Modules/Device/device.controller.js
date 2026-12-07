import { db } from "../../src/prisma/db.ts";
import { asyncHandler } from "../../Utils/asyncHandler.js";
import ApiError from "../../Utils/ApiError.js";
import { sendResponse } from "../../Utils/responseHandler.js";


//show all devices of a field
export const getDeviceofFaild = asyncHandler(async (req, res) => {
    // Intentionally preserved response shape (must remain byte-identical):
    //   - success body has no `message` field
    //   - the error path returns a bare JSON string (err.message), not an object
    // Because of that, the try/catch here is kept instead of letting the
    // centralized handler build the response.
    try {
        const { fieldId } = req.params
        if (!fieldId || fieldId <= 0 || !Number(fieldId)) {
            return res.status(400).json({
                message: "Field ID is required"
            });
        }
        const field = await db.orm.public.Field
            .where((field) => field.id.eq(fieldId))
            .include("farm")
            .include("deviceFields", (deviceField) => deviceField.include("device"))
            .first()
        if (!field || field.farm.userId !== req.user.id) {
            return res.status(404).json({
                message: "Field not found"
            });
        }
        return res.json({
            field:
            {
                name: field.name,
                id: field.id,
                farmId: field.farmId,
                userId: field.userId,
                createdAt: field.createdAt,
                updatedAt: field.updatedAt,
            }, farm: {
                name: field.farm.name,
                id: field.farm.id,
                userId: field.farm.userId,
            }, deviceFields: field.deviceFields
        })
    } catch (err) {
        return res.status(500).json(err.message)
    }
});
//register device

export const registerDevice = asyncHandler(async (req, res) => {
    const { device_uid, name } = req.body;

    if (!device_uid || !name) {
        throw new ApiError(400, "All fields are required");
    }

    const result = await db.transaction(async (tx) => {

        // 1. Create Device
        const device = await tx.orm.public.Devices.create({
            device_uid,
            name,
        });

        // 2. Create Sensors
        const sensors = await tx.orm.public.Sensors.createAll(
            [
                {
                    deviceId: device.id,
                    sensor_type: "temperature",
                    unit: "℃",
                    hardware_model: "DHT11",
                    sensor_type: "DHT11",
                    channel_key: "temperature",
                },
                {
                    deviceId: device.id,
                    sensor_type: "humidity",
                    unit: "%",
                    hardware_model: "DHT11",
                    sensor_type: "DHT11",
                    channel_key: "humidity",
                },
                {
                    deviceId: device.id,
                    sensor_type: "light",
                    unit: "lux",
                    hardware_model: "LDR",
                    sensor_type: "LDR",
                    channel_key: "light",
                },
                {
                    deviceId: device.id,
                    sensor_type: "soil",
                    unit: "%",
                    hardware_model: "SOIL_MOISTURE",
                    sensor_type: "SOIL_MOISTURE",
                    channel_key: "soil",
                },
                {
                    deviceId: device.id,
                    sensor_type: "ph",
                    unit: "pH",
                    hardware_model: "SOIL_PH",
                    sensor_type: "SOIL_PH",
                    channel_key: "ph",
                },
            ]
        );

        // 3. Return both results
        return {
            device,
            sensors
        };
    });

    return sendResponse(res, 201, "Device registered successfully", {
        data: {
            device: result.device,
            sensors: result.sensors
        }
    });
});



//connect device to field

export const connectDevice = asyncHandler(async (req, res) => {
    const { fieldId } = req.params;
    const { device_uid } = req.body;

    if (!device_uid) {
        throw new ApiError(400, "Device UID is required");
    }

    // 1. Find device
    const device = await db.orm.public.Devices
        .where(device => device.device_uid.eq(device_uid))
        .first();

    if (!device) {
        throw new ApiError(404, "Device not found");
    }

    // 2. Find field and verify ownership
    const field = await db.orm.public.Field
        .where(field => field.id.eq(Number(fieldId)))
        .include("farm")
        .first();

    if (!field || field.farm.userId !== req.user.id) {
        throw new ApiError(404, "Field not found");
    }

    // 3. Transaction
    let result;

    try {
        result = await db.transaction(async (tx) => {

            // Check existing connection
            const existingConnection = await tx.orm.public.DeviceFields
                .where({
                    deviceId: device.id,
                    fieldId: field.id
                })
                .first();

            if (existingConnection) {
                throw new Error("DEVICE_ALREADY_CONNECTED");
            }

            // Create relationship
            const connected = await tx.orm.public.DeviceFields.create({
                deviceId: device.id,
                fieldId: field.id
            });

            // Update all sensors belonging to this device
            const updatedSensors = await tx.orm.public.Sensors
                .where(sensor => sensor.deviceId.eq(device.id))
                .updateAll({
                    fieldId: field.id
                });

            return {
                connected,
                updatedSensors
            };
        });
    } catch (err) {
        // Preserve the original 409 mapping for the sentinel thrown inside the transaction.
        if (err.message === "DEVICE_ALREADY_CONNECTED") {
            throw new ApiError(409, "Device is already connected to this field");
        }

        throw err;
    }

    return sendResponse(res, 200, "Device connected successfully", {
        data: {
            device,
            field,
            connection: result.connected,
            sensors: result.updatedSensors
        }
    });
});


//disconnect device from field

export const disconnectDevice = asyncHandler(async (req, res) => {
    const { fieldId, deviceId } = req.params;

    if (!deviceId) {
        throw new ApiError(400, "Device ID is required");
    }
    if (!fieldId) {
        throw new ApiError(400, "Field ID is required");
    }

    // 1. Find device
    const device = await db.orm.public.Devices
        .where(device => device.id.eq(Number(deviceId)))
        .first();

    if (!device) {
        throw new ApiError(404, "Device not found");
    }

    // 2. Find field and verify ownership
    const field = await db.orm.public.Field
        .where(field => field.id.eq(Number(fieldId)))
        .include("farm")
        .first();

    if (!field || field.farm.userId !== req.user.id) {
        throw new ApiError(404, "Field not found");
    }

    let result;

    try {
        result = await db.transaction(async (tx) => {
            // Check existing connection
            const existingConnection = await tx.orm.public.DeviceFields
                .where({
                    deviceId: device.id,
                    fieldId: field.id
                })
                .first();

            if (!existingConnection) {
                throw new Error("DEVICE_NOT_CONNECTED");
            }
            // Delete relationship
            await tx.orm.public.DeviceFields.delete(existingConnection.id);
            // Update all sensors belonging to this device
            const updatedSensors = await tx.orm.public.Sensors
                .where(sensor => sensor.deviceId.eq(device.id))
                .updateAll({
                    fieldId: null
                });
            return {
                disconnected: existingConnection,
                updatedSensors
            };

        });
    } catch (err) {
        // Preserve the original 409 mapping for the sentinel thrown inside the transaction.
        if (err.message === "DEVICE_NOT_CONNECTED") {
            throw new ApiError(409, "Device is not connected to this field");
        }

        throw err;
    }

    return sendResponse(res, 200, "Device disconnected successfully", {
        data: {
            device,
            field,
            connection: result.disconnected,
            sensors: result.updatedSensors
        }
    });
});
