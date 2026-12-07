import { describe, it, expect, beforeAll } from "vitest";
import {
    app,
    request,
    createUserWithToken,
    uniqueEmail,
    authHeader,
    trackUser
} from "../helpers.js";
import { generateAccessToken } from "../../Utils/generateToken.js";

describe("Admin endpoints", () => {
    let admin;
    let normal;

    beforeAll(async () => {
        admin = await createUserWithToken({ name: "Admin User", role: "ADMIN" });
        normal = await createUserWithToken({ name: "Normal User", role: "USER" });
    });

    // -----------------------------------------------------------------------
    // Create admin
    // -----------------------------------------------------------------------
    describe("POST /admin/createadmin", () => {
        const payload = (overrides = {}) => ({
            name: "New Admin",
            email: uniqueEmail("newadmin"),
            password: "Password123",
            role: "admin",
            ...overrides
        });

        it("creates an admin when requested by an admin", async () => {
            const body = payload();

            const res = await request(app)
                .post("/admin/createadmin")
                .set(authHeader(admin.token))
                .send(body);

            expect(res.status).toBe(201);
            expect(res.body.message).toBe("Admin created successfully");
            trackUser(res.body.admin.id);
            expect(res.body.admin.email).toBe(body.email);
            expect(res.body.admin.role).toBe("ADMIN");
            expect(typeof res.body.accessToken).toBe("string");
            expect(typeof res.body.refreshToken).toBe("string");
        });

        it("returns 400 when fields are missing", async () => {
            const res = await request(app)
                .post("/admin/createadmin")
                .set(authHeader(admin.token))
                .send({ name: "No Email" });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "All fields are required" });
        });

        it("returns 400 when the email already exists", async () => {
            const body = payload();
            const first = await request(app)
                .post("/admin/createadmin")
                .set(authHeader(admin.token))
                .send(body);
            trackUser(first.body.admin.id);

            const res = await request(app)
                .post("/admin/createadmin")
                .set(authHeader(admin.token))
                .send(body);

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ message: "Email already exists" });
        });

        it("returns 403 for a normal user", async () => {
            const res = await request(app)
                .post("/admin/createadmin")
                .set(authHeader(normal.token))
                .send(payload());

            expect(res.status).toBe(403);
            expect(res.body).toEqual({ message: "Forbidden" });
        });

        it("returns 401 without a token", async () => {
            const res = await request(app)
                .post("/admin/createadmin")
                .send(payload());

            expect(res.status).toBe(401);
        });
    });

    // -----------------------------------------------------------------------
    // List users
    // -----------------------------------------------------------------------
    describe("GET /admin/users/all", () => {
        it("returns the user list for an admin", async () => {
            const res = await request(app)
                .get("/admin/users/all")
                .set(authHeader(admin.token));

            expect(res.status).toBe(200);
            expect(res.body.message).toBe("Users retrieved successfully");
            expect(Array.isArray(res.body.users)).toBe(true);
            expect(res.body.userCount).toBe(res.body.users.length);
        });

        it("returns 403 for a normal user", async () => {
            const res = await request(app)
                .get("/admin/users/all")
                .set(authHeader(normal.token));

            expect(res.status).toBe(403);
            expect(res.body).toEqual({ message: "Forbidden" });
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).get("/admin/users/all");
            expect(res.status).toBe(401);
        });

        it("returns 404 when the token's user no longer exists", async () => {
            const ghostToken = generateAccessToken({
                id: 987654321,
                email: "ghost@smartfarm.test",
                name: "Ghost"
            });

            const res = await request(app)
                .get("/admin/users/all")
                .set(authHeader(ghostToken));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "User not found" });
        });
    });

    // -----------------------------------------------------------------------
    // List farms / fields (restricted to admins)
    // -----------------------------------------------------------------------
    describe("GET /admin/farms/all", () => {
        it("returns 403 for a normal user", async () => {
            const res = await request(app)
                .get("/admin/farms/all")
                .set(authHeader(normal.token));

            expect(res.status).toBe(403);
            expect(res.body).toEqual({ message: "Forbidden" });
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).get("/admin/farms/all");
            expect(res.status).toBe(401);
        });

        it("fails for an admin (known bug: unknown plural model)", async () => {
            // The controller calls db.orm.public.Farms.findMany(); the model is
            // named `Farm`, so this endpoint currently errors with a 500.
            const res = await request(app)
                .get("/admin/farms/all")
                .set(authHeader(admin.token));

            expect(res.status).toBe(500);
        });
    });

    describe("GET /admin/fields/all", () => {
        it("returns 403 for a normal user", async () => {
            const res = await request(app)
                .get("/admin/fields/all")
                .set(authHeader(normal.token));

            expect(res.status).toBe(403);
            expect(res.body).toEqual({ message: "Forbidden" });
        });

        it("returns 401 without a token", async () => {
            const res = await request(app).get("/admin/fields/all");
            expect(res.status).toBe(401);
        });

        it("fails for an admin (known bug: unknown plural model)", async () => {
            // The controller calls db.orm.public.Fields.findMany(); the model is
            // named `Field`, so this endpoint currently errors with a 500.
            const res = await request(app)
                .get("/admin/fields/all")
                .set(authHeader(admin.token));

            expect(res.status).toBe(500);
        });
    });
});
