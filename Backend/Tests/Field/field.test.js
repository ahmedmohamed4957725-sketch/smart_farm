import { describe, it, expect, beforeAll } from "vitest";
import {
    app,
    db,
    request,
    createUserWithToken,
    createFarm,
    createField,
    authHeader
} from "../helpers.js";

describe("Field endpoints", () => {
    let owner;
    let other;

    beforeAll(async () => {
        owner = await createUserWithToken({ name: "Field Owner" });
        other = await createUserWithToken({ name: "Field Other" });
    });

    const createReq = (farmId, body, token = owner.token) =>
        request(app)
            .post(`/farms/${farmId}/fields/create`)
            .set(authHeader(token))
            .send(body);

    // -----------------------------------------------------------------------
    // Create
    // -----------------------------------------------------------------------
    describe("POST /farms/:farmId/fields/create", () => {
        it("creates a field inside the farm", async () => {
            const farm = await createFarm(owner.user.id, { name: "Field Farm A" });

            const res = await createReq(farm.id, { name: "North Field", area: 3.2 });

            expect(res.status).toBe(201);
            expect(res.body.message).toBe("Field created successfully");
            expect(res.body.field.name).toBe("North Field");
            expect(Number(res.body.field.farmId)).toBe(Number(farm.id));

            const stored = await db.orm.public.Field.first({ id: res.body.field.id });
            expect(stored).toBeTruthy();
            expect(stored.name).toBe("North Field");
        });

        it("returns 400 when the name is missing", async () => {
            const farm = await createFarm(owner.user.id);

            const res = await createReq(farm.id, { area: 1 });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "Name is required" });
        });

        it("returns 404 for a nonexistent farm", async () => {
            const res = await createReq(99999999, { name: "Ghost Field" });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Farm not found" });
        });

        it("returns 404 when the farm belongs to another user", async () => {
            const farm = await createFarm(other.user.id, { name: "Other Field Farm" });

            const res = await createReq(farm.id, { name: "Intruder Field" });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Farm not found" });
        });

        it("returns 401 without a token", async () => {
            const farm = await createFarm(owner.user.id);
            const res = await request(app)
                .post(`/farms/${farm.id}/fields/create`)
                .send({ name: "X" });

            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Get all field of a farm
    // -----------------------------------------------------------------------
    describe("GET /farms/:farmId/fields/all", () => {
        it("returns the fields together with the farm name", async () => {
            const farm = await createFarm(owner.user.id, { name: "Listed Farm" });
            await createField(farm.id, { name: "Field One" });
            await createField(farm.id, { name: "Field Two" });

            const res = await request(app)
                .get(`/farms/${farm.id}/fields/all`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Fields retrieved successfully");
            expect(res.body.farmName).toBe("Listed Farm");
            expect(res.body.fields.length).toBeGreaterThanOrEqual(2);
        });

        it("returns 404 for a nonexistent farm", async () => {
            const res = await request(app)
                .get("/farms/99999999/fields/all")
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Farm not found" });
        });

        it("returns 401 without a token", async () => {
            const farm = await createFarm(owner.user.id);
            const res = await request(app).get(`/farms/${farm.id}/fields/all`);

            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Search by name
    // -----------------------------------------------------------------------
    describe("GET /farms/fields/search/:name", () => {
        it("finds matching fields across the user's farms", async () => {
            const farm = await createFarm(owner.user.id, { name: "Search Farm" });
            await createField(farm.id, { name: "FindMeField" });

            const res = await request(app)
                .get("/farms/fields/search/FindMeField")
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Fields retrieved successfully");
            expect(
                res.body.fields.some((f) => f.name === "FindMeField")
            ).toBe(true);
        });

        it("returns an empty list when nothing matches", async () => {
            await createFarm(owner.user.id, { name: "Empty Search Farm" });

            const res = await request(app)
                .get("/farms/fields/search/NoMatchField_X1")
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.fields).toEqual([]);
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).get("/farms/fields/search/Anything");
            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Update
    // -----------------------------------------------------------------------
    describe("PUT /farms/:farmId/fields/:id", () => {
        it("updates a field owned by the user", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id, { name: "Old Field" });

            const res = await request(app)
                .put(`/farms/${farm.id}/fields/${field.id}`)
                .set(authHeader(owner.token))
                .send({ name: "New Field", area: 9 });

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Field updated successfully");

            const stored = await db.orm.public.Field.first({ id: field.id });
            expect(stored.name).toBe("New Field");
        });

        it("returns 400 when the name is missing", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id);

            const res = await request(app)
                .put(`/farms/${farm.id}/fields/${field.id}`)
                .set(authHeader(owner.token))
                .send({ area: 2 });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "Name is required" });
        });

        it("returns 404 for a nonexistent field", async () => {
            const farm = await createFarm(owner.user.id);

            const res = await request(app)
                .put(`/farms/${farm.id}/fields/99999999`)
                .set(authHeader(owner.token))
                .send({ name: "Nope" });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Field not found" });
        });

        it("does not modify another user's field", async () => {
            const farm = await createFarm(other.user.id, { name: "Other Farm For Update" });
            const field = await createField(farm.id, { name: "Other Field" });

            await request(app)
                .put(`/farms/${farm.id}/fields/${field.id}`)
                .set(authHeader(owner.token))
                .send({ name: "Hijacked Field" });

            const stored = await db.orm.public.Field.first({ id: field.id });
            expect(stored.name).toBe("Other Field");
        });
    });

    // -----------------------------------------------------------------------
    // Delete
    // -----------------------------------------------------------------------
    describe("DELETE /farms/:farmId/fields/:id", () => {
        it("deletes a field owned by the user", async () => {
            const farm = await createFarm(owner.user.id);
            const field = await createField(farm.id, { name: "Doomed Field" });

            const res = await request(app)
                .delete(`/farms/${farm.id}/fields/${field.id}`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Field deleted successfully");

            const stored = await db.orm.public.Field.first({ id: field.id });
            expect(stored).toBeFalsy();
        });

        it("returns 404 for a nonexistent field", async () => {
            const farm = await createFarm(owner.user.id);

            const res = await request(app)
                .delete(`/farms/${farm.id}/fields/99999999`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Field not found" });
        });

        it("returns 404 when deleting another user's field", async () => {
            const farm = await createFarm(other.user.id, { name: "Other Farm For Delete" });
            const field = await createField(farm.id, { name: "Protected Field" });

            const res = await request(app)
                .delete(`/farms/${farm.id}/fields/${field.id}`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);

            const stored = await db.orm.public.Field.first({ id: field.id });
            expect(stored).toBeTruthy();
        });
    });
});
