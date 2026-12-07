import { describe, it, expect, beforeAll } from "vitest";
import {
    app,
    db,
    request,
    createUserWithToken,
    createFarm,
    createField,
    uniqueDeviceUid,
    authHeader,
    trackDevice
} from "../helpers.js";

describe("Device endpoints", () => {
    let owner;
    let other;

    beforeAll(async () => {
        owner = await createUserWithToken({ name: "Device Owner" });
        other = await createUserWithToken({ name: "Device Other" });
    });

    // Registers a device through the real endpoint and tracks it for cleanup.
    const registerDevice = async (token = owner.token, overrides = {}) => {
        const uid = overrides.device_uid || uniqueDeviceUid();
        const res = await request(app)
            .post("/device/registerdevice")
            .set(authHeader(token))
            .send({ device_uid: uid, name: overrides.name || "Station" });

        if (res.body?.data?.device?.id !== undefined) {
            trackDevice(res.body.data.device.id);
        }

        return { res, uid, deviceId: res.body?.data?.device?.id };
    };

    // -----------------------------------------------------------------------
    // Register
    // -----------------------------------------------------------------------
    describe("POST /device/registerdevice", () => {
        it("registers a device together with its default sensors", async () => {
            const { res, uid } = await registerDevice();

            expect(res.status).toBe(201);
            expect(res.body.message).toBe("Device registered successfully");
            expect(res.body.data.device.name).toBe("Station");
            expect(res.body.data.sensors).toHaveLength(5);

            const stored = await db.orm.public.Devices
                .where((d) => d.device_uid.eq(uid))
                .first();
            expect(stored).toBeTruthy();

            const sensors = await db.orm.public.Sensors
                .where((s) => s.deviceId.eq(stored.id))
                .all();
            expect(sensors).toHaveLength(5);
        });

        it("returns 400 when fields are missing", async () => {
            const res = await request(app)
                .post("/device/registerdevice")
                .set(authHeader(owner.token))
                .send({ name: "No uid" });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "All fields are required" });
        });

        it("fails when the device uid is already registered", async () => {
            const { uid } = await registerDevice();

            const res = await request(app)
                .post("/device/registerdevice")
                .set(authHeader(owner.token))
                .send({ device_uid: uid, name: "Duplicate" });

            // The unique constraint on device_uid is violated; the centralized
            // handler reports it as a 500 (the message is not masked outside production).
            expect(res.status).toBe(500);
        });

        it("returns 401 without a token", async () => {
            const res = await request(app)
                .post("/device/registerdevice")
                .send({ device_uid: uniqueDeviceUid(), name: "X" });

            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Get devices of a field
    // -----------------------------------------------------------------------
    describe("GET /field/:fieldId/getdevice", () => {
        it("returns the field, its farm and its device links", async () => {
            const farm = await createFarm(owner.user.id, { name: "Device Farm" });
            const field = await createField(farm.id, { name: "Device Field" });

            const res = await request(app)
                .get(`/field/${field.id}/getdevice`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(Number(res.body.field.id)).toBe(Number(field.id));
            expect(Number(res.body.farm.id)).toBe(Number(farm.id));
            expect(Array.isArray(res.body.deviceFields)).toBe(true);
            // Preserved shape: no `message` field on this response.
            expect(res.body.message).toBeUndefined();
        });

        it("returns 400 for an invalid field id", async () => {
            const res = await request(app)
                .get("/field/abc/getdevice")
                .set(authHeader(owner.token));

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "Field ID is required" });
        });

        it("returns 404 for a nonexistent field", async () => {
            const res = await request(app)
                .get("/field/99999999/getdevice")
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Field not found" });
        });

        it("returns 404 for another user's field", async () => {
            const farm = await createFarm(other.user.id, { name: "Foreign Device Farm" });
            const field = await createField(farm.id, { name: "Foreign Device Field" });

            const res = await request(app)
                .get(`/field/${field.id}/getdevice`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).get("/field/1/getdevice");
            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Connect
    // -----------------------------------------------------------------------
    describe("POST /field/:fieldId/connectdevice", () => {
        it("connects a device to a field and links its sensors", async () => {
            const farm = await createFarm(owner.user.id, { name: "Connect Farm" });
            const field = await createField(farm.id, { name: "Connect Field" });
            const { uid, deviceId } = await registerDevice();

            const res = await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .set(authHeader(owner.token))
                .send({ device_uid: uid });

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Device connected successfully");

            const link = await db.orm.public.DeviceFields
                .where({ deviceId: Number(deviceId), fieldId: Number(field.id) })
                .first();
            expect(link).toBeTruthy();

            const sensors = await db.orm.public.Sensors
                .where((s) => s.deviceId.eq(Number(deviceId)))
                .all();
            expect(sensors.every((s) => Number(s.fieldId) === Number(field.id))).toBe(true);
        });

        it("returns 400 when the device uid is missing", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);

            const res = await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .set(authHeader(owner.token))
                .send({});

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "Device UID is required" });
        });

        it("returns 404 for an unknown device", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);

            const res = await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .set(authHeader(owner.token))
                .send({ device_uid: uniqueDeviceUid("UNKNOWN") });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Device not found" });
        });

        it("returns 404 when the field belongs to another user", async () => {
            const farm = await createFarm(other.user.id, { name: "Foreign Connect Farm" });
            const field = await createField(farm.id, { name: "Foreign Connect Field" });
            const { uid } = await registerDevice();

            const res = await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .set(authHeader(owner.token))
                .send({ device_uid: uid });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Field not found" });
        });

        it("returns 409 when the device is already connected", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);
            const { uid } = await registerDevice();

            await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .set(authHeader(owner.token))
                .send({ device_uid: uid });

            const res = await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .set(authHeader(owner.token))
                .send({ device_uid: uid });

            expect(res.status).toBe(409);
            expect(res.body).toEqual({
                message: "Device is already connected to this field"
            });
        });

        it("returns 401 without a token", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);

            const res = await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .send({ device_uid: "x" });

            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Disconnect
    // -----------------------------------------------------------------------
    describe("DELETE /field/:fieldId/device/:deviceId/disconnectdevice", () => {
        it("returns 404 for an unknown device", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);

            const res = await request(app)
                .delete(`/field/${field.id}/device/99999999/disconnectdevice`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Device not found" });
        });

        it("returns 409 when the device is not connected to the field", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);
            const { deviceId } = await registerDevice();

            const res = await request(app)
                .delete(`/field/${field.id}/device/${deviceId}/disconnectdevice`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(409);
            expect(res.body).toEqual({
                message: "Device is not connected to this field"
            });
        });

        it("disconnects a connected device (known bug: link row is not removed)", async () => {
            const farm = await createFarm(owner.user.id, { name: "Disconnect Farm" });
            const field = await createField(farm.id, { name: "Disconnect Field" });
            const { uid, deviceId } = await registerDevice();

            await request(app)
                .post(`/field/${field.id}/connectdevice`)
                .set(authHeader(owner.token))
                .send({ device_uid: uid });

            const res = await request(app)
                .delete(`/field/${field.id}/device/${deviceId}/disconnectdevice`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Device disconnected successfully");

            // The sensors are unlinked from the field...
            const sensors = await db.orm.public.Sensors
                .where((s) => s.deviceId.eq(Number(deviceId)))
                .all();
            expect(sensors.every((s) => s.fieldId === null)).toBe(true);

            // ...but the device_fields row is NOT deleted. The controller calls
            // `DeviceFields.delete(existingConnection.id)` while DeviceFields has a
            // composite primary key ([deviceId, fieldId]) and no `id` column, so the
            // delete silently matches nothing. This asserts the CURRENT behaviour so
            // the suite flags the endpoint once the bug is fixed.
            const link = await db.orm.public.DeviceFields
                .where({ deviceId: Number(deviceId), fieldId: Number(field.id) })
                .first();
            expect(link).toBeTruthy();
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).delete(
                "/field/1/device/1/disconnectdevice"
            );
            expect(res.status).toBe(401);
        });
    });
});
