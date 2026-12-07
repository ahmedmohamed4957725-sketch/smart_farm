import { describe, it, expect, beforeAll } from "vitest";
import {
    app,
    db,
    request,
    createUserWithToken,
    createFarm,
    authHeader
} from "../helpers.js";

describe("Farm endpoints", () => {
    let owner;
    let other;

    beforeAll(async () => {
        owner = await createUserWithToken({ name: "Farm Owner" });
        other = await createUserWithToken({ name: "Other Owner" });
    });

    const createReq = (body, token = owner.token) =>
        request(app).post("/farms/create").set(authHeader(token)).send(body);

    // -----------------------------------------------------------------------
    // Create
    // -----------------------------------------------------------------------
    describe("POST /farms/create", () => {
        it("creates a farm owned by the authenticated user", async () => {
            const res = await createReq({
                name: "Green Farm",
                location: "Suez, Egypt",
                area: 12.5
            });

            expect(res.status).toBe(201);
            expect(res.body.message).toBe("Farm created successfully");
            expect(res.body.farm.name).toBe("Green Farm");
            expect(Number(res.body.farm.userId)).toBe(Number(owner.user.id));

            const stored = await db.orm.public.Farm.first({ id: res.body.farm.id });
            expect(stored).toBeTruthy();
            expect(stored.name).toBe("Green Farm");
        });

        it("returns 400 when the name is missing", async () => {
            const res = await createReq({ location: "Nowhere" });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "Name is required" });
        });

        it("returns 401 without a token", async () => {
            const res = await request(app)
                .post("/farms/create")
                .send({ name: "X" });

            expect(res.status).toBe(401);
            expect(res.body).toEqual({ message: "Not authenticated" });
        });

        it("returns 401 with an invalid token", async () => {
            const res = await request(app)
                .post("/farms/create")
                .set(authHeader("not.a.valid.token"))
                .send({ name: "X" });

            expect(res.status).toBe(401);
            expect(res.body).toEqual({ message: "Invalid or expired token" });
        });
    });

    // -----------------------------------------------------------------------
    // Get all
    // -----------------------------------------------------------------------
    describe("GET /farms/all", () => {
        it("returns only the authenticated user's farms", async () => {
            const mine = await createFarm(owner.user.id, { name: "Owner Only Farm" });
            const theirs = await createFarm(other.user.id, { name: "Other Only Farm" });

            const res = await request(app)
                .get("/farms/all")
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Farms retrieved successfully");

            const ids = res.body.farms.map((f) => Number(f.id));
            expect(ids).toContain(Number(mine.id));
            expect(ids).not.toContain(Number(theirs.id));
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).get("/farms/all");
            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // Get by name
    // -----------------------------------------------------------------------
    describe("GET /farms/:name", () => {
        it("returns a farm by name", async () => {
            await createFarm(owner.user.id, { name: "Distinct Named Farm" });

            const res = await request(app)
                .get(`/farms/${encodeURIComponent("Distinct Named Farm")}`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Farm retrieved successfully");
            expect(res.body.farm.name).toBe("Distinct Named Farm");
        });

        it("returns 404 for a farm that does not exist", async () => {
            const res = await request(app)
                .get("/farms/NoSuchFarm_X9")
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Farm not found" });
        });

        it("returns 404 for another user's farm", async () => {
            await createFarm(other.user.id, { name: "Secret Farm X" });

            const res = await request(app)
                .get(`/farms/${encodeURIComponent("Secret Farm X")}`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
        });
    });

    // -----------------------------------------------------------------------
    // Update
    // -----------------------------------------------------------------------
    describe("PUT /farms/:farmId", () => {
        it("updates a farm owned by the user", async () => {
            const farm = await createFarm(owner.user.id, { name: "Before Update" });

            const res = await request(app)
                .put(`/farms/${farm.id}`)
                .set(authHeader(owner.token))
                .send({ name: "After Update", location: "Cairo", area: 5 });

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Farm updated successfully");

            const stored = await db.orm.public.Farm.first({ id: farm.id });
            expect(stored.name).toBe("After Update");
        });

        it("returns 400 when the name is missing", async () => {
            const farm = await createFarm(owner.user.id);

            const res = await request(app)
                .put(`/farms/${farm.id}`)
                .set(authHeader(owner.token))
                .send({ location: "Cairo" });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "Name is required" });
        });

        it("does not modify another user's farm", async () => {
            const farm = await createFarm(other.user.id, { name: "Protected Farm" });

            await request(app)
                .put(`/farms/${farm.id}`)
                .set(authHeader(owner.token))
                .send({ name: "Hijacked" });

            const stored = await db.orm.public.Farm.first({ id: farm.id });
            expect(stored.name).toBe("Protected Farm");
        });
    });

    // -----------------------------------------------------------------------
    // Delete
    // -----------------------------------------------------------------------
    describe("DELETE /farms/:farmId", () => {
        it("deletes a farm owned by the user", async () => {
            const farm = await createFarm(owner.user.id, { name: "Doomed Farm" });

            const res = await request(app)
                .delete(`/farms/${farm.id}`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Farm deleted successfully");

            const stored = await db.orm.public.Farm.first({ id: farm.id });
            expect(stored).toBeFalsy();
        });

        it("returns 404 for a nonexistent farm", async () => {
            const res = await request(app)
                .delete("/farms/99999999")
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                message: "Farm not found or you are not authorized to delete it"
            });
        });

        it("returns 404 when deleting another user's farm", async () => {
            const farm = await createFarm(other.user.id, { name: "Not Yours" });

            const res = await request(app)
                .delete(`/farms/${farm.id}`)
                .set(authHeader(owner.token));

            expect(res.status).toBe(404);

            const stored = await db.orm.public.Farm.first({ id: farm.id });
            expect(stored).toBeTruthy();
        });
    });
});
