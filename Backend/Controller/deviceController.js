import { db } from "../src/prisma/db.ts";


//show all devices of a field
export const getDeviceofFaild = async (req , res) =>{
    try{
    const {fieldId} = req.params
    if (!fieldId || fieldId <= 0 || !Number(fieldId)) {
        return res.status(400).json({
            message: "Field ID is required"
        });
    }
    const field = await db.orm.public.Field
    .where((field) => field.id.eq(fieldId))
    .include("farm")
    .include("deviceFields", (deviceField) => deviceField.include("device").include("sensors"), (sensors) => sensors.field_id.eq(fieldId))
    .first()
        if (!field || field.farm.userId !== req.user.id) {
            return res.status(404).json({
                message: "Field not found"
            });
        }
    return res.json({field: 
        {
            name: field.name,
            id: field.id,
            farmId: field.farmId,
            userId: field.userId,
            createdAt: field.createdAt,
            updatedAt: field.updatedAt,
        },farm: {
            name: field.farm.name,
            id: field.farm.id,
            userId: field.farm.userId,
        }, deviceFields: field.deviceFields})
    }catch(err){
        return res.status(500).json(err.message)
    }
}
//register device

export const registerDevice = async (req, res) => {
    try {
        const { device_uid, name } = req.body;

        if (!device_uid || !name) {
            return res.status(400).json({
                message: "All fields are required"
            });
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

        return res.status(201).json({
            message: "Device registered successfully",
            data: {
                device: result.device,
                sensors: result.sensors
                
            }
        });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};



//connect device to field

export const connectDevice = async (req, res) => {
    try {
        const { fieldId } = req.params;
        const { device_uid } = req.body;

        if (!device_uid) {
            return res.status(400).json({
                message: "Device UID is required"
            });
        }

        // 1. Find device
        const device = await db.orm.public.Devices
            .where(device => device.device_uid.eq(device_uid))
            .first();

        if (!device) {
            return res.status(404).json({
                message: "Device not found"
            });
        }

        // 2. Find field and verify ownership
        const field = await db.orm.public.Field
            .where(field => field.id.eq(Number(fieldId)))
            .include("farm")
            .first();

        if (!field || field.farm.userId !== req.user.id) {
            return res.status(404).json({
                message: "Field not found"
            });
        }

        // 3. Transaction
        const result = await db.transaction(async (tx) => {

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

        return res.status(200).json({
            message: "Device connected successfully",
            data: {
                device,
                field,
                connection: result.connected,
                sensors: result.updatedSensors
            }
        });

    } catch (err) {

        if (err.message === "DEVICE_ALREADY_CONNECTED") {
            return res.status(409).json({
                message: "Device is already connected to this field"
            });
        }

        return res.status(500).json({
            message: err.message
        });
    }
};


//disconnect device from field

export const disconnectDevice = async (req, res) => {
    try{
        const { fieldId , deviceId } = req.params;
        if (!deviceId) {
            return res.status(400).json({
                message: "Device ID is required"
            });
        }
        if (!fieldId) {
            return res.status(400).json({
                message: "Field ID is required"
            });
        }
        // 1. Find device
        const device = await db.orm.public.Devices
            .where(device => device.id.eq(Number(deviceId)))
            .first();

        if (!device) {
            return res.status(404).json({
                message: "Device not found"
            });
        }
        // 2. Find field and verify ownership
        const field = await db.orm.public.Field
            .where(field => field.id.eq(Number(fieldId)))
            .include("farm")
            .first();

        if (!field || field.farm.userId !== req.user.id) {
            return res.status(404).json({
                message: "Field not found"
            });
        } 
        const result = await db.transaction(async (tx) => {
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
        return res.status(200).json({
            message: "Device disconnected successfully",
            data: {
                device,
                field,
                connection: result.disconnected,
                sensors: result.updatedSensors
            }
        });
    } catch (err) {
        if (err.message === "DEVICE_NOT_CONNECTED") {
            return res.status(409).json({
                message: "Device is not connected to this field"
            });
        }
        return res.status(500).json({
            message: err.message
        });
    }
}