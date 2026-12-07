import { describe, it, expect, beforeAll } from "vitest";
import {
    app,
    db,
    request,
    createUserWithToken,
    createFarm,
    createField,
    createCrop,
    authHeader
} from "../helpers.js";

describe("Crop endpoints", () => {
    let owner;
    let other;

    beforeAll(async () => {
        owner = await createUserWithToken({ name: "Crop Owner" });
        other = await createUserWithToken({ name: "Crop Other" });
    });

    // -----------------------------------------------------------------------
    // Get all crops
    // -----------------------------------------------------------------------
    describe("GET /crops/all", () => {
        it("returns the crop catalogue", async () => {
            const crop = await createCrop({ name: "Tomato Test Crop" });

            const res = await request(app)
                .get("/crops/all")
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Crops retrieved successfully");
            expect(Array.isArray(res.body.crops)).toBe(true);
            expect(
                res.body.crops.some((c) => Number(c.id) === Number(crop.id))
            ).toBe(true);
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).get("/crops/all");
            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Select a crop for a field
    // -----------------------------------------------------------------------
    describe("PATCH /fields/:fieldId/crops/:cropId", () => {
        const patch = (fieldId, cropId, token = owner.token) =>
            request(app)
                .patch(`/fields/${fieldId}/crops/${cropId}`)
                .set(authHeader(token))
                .send({});

        it("assigns a crop to a field", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id, { name: "Crop Target Field" });
            const crop = await createCrop({ name: "Assigned Crop" });

            const res = await patch(field.id, crop.id);

            expect(res.status).toBe(201);
            expect(res.body.message).toBe("Crop selected successfully");

            const stored = await db.orm.public.Field.first({ id: field.id });
            expect(Number(stored.cropId)).toBe(Number(crop.id));
        });

        it("returns 401 without a token", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);
            const crop = await createCrop();

            const res = await request(app)
                .patch(`/fields/${field.id}/crops/${crop.id}`)
                .send({});

            expect(res.status).toBe(401);
        });

        it("allows assigning to another user's field (no ownership check)", async () => {
            // Characterisation test: the route only uses verifyToken, so any
            // authenticated user can attach a crop to any existing field.
            const farm = await createFarm(other.user.id, { name: "Foreign Crop Farm" });
            const field = await createField(farm.id, { name: "Foreign Field" });
            const crop = await createCrop();

            const res = await patch(field.id, crop.id);

            expect(res.status).toBe(201);
            const stored = await db.orm.public.Field.first({ id: field.id });
            expect(Number(stored.cropId)).toBe(Number(crop.id));
        });

        it("rejects a nonexistent crop (foreign-key violation)", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id, { name: "Bad Crop Field" });

            const res = await patch(field.id, 99999999);

            expect(res.status).toBe(500);

            const stored = await db.orm.public.Field.first({ id: field.id });
            expect(stored.cropId).toBeNull();
        });
    });
});
