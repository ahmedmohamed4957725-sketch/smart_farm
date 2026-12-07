import bcrypt from "bcrypt";
import request from "supertest";
import {
    trackUser,
    trackDevice,
    trackCrop
} from "./setup.js";
import { generateAccessToken } from "../Utils/generateToken.js";

// Imported dynamically so that setup.js (env wiring) has already been evaluated.
const { default: app } = await import("../app.js");
const { db } = await import("../src/prisma/db.ts");

export { app, db, request };

// ---------------------------------------------------------------------------
// Unique values so parallel/sequential test files never collide in the DB.
// ---------------------------------------------------------------------------
export const uniqueSuffix = () =>
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const uniqueEmail = (prefix = "user") =>
    `${prefix}_${uniqueSuffix()}@smartfarm.test`;

export const uniqueDeviceUid = (prefix = "TESTDEV") =>
    `${prefix}-${uniqueSuffix()}`;

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
export const createTestUser = async ({
    name = "Test User",
    email = uniqueEmail(),
    password = "Password123",
    role = "USER",
    googleId = undefined
} = {}) => {
    const record = {
        name,
        email,
        password: await bcrypt.hash(password, 10),
        role
    };

    if (googleId) record.googleId = googleId;

    const user = await db.orm.public.Users.create(record);
    trackUser(user.id);

    return { user, email, password };
};

export const createAdminUser = async () =>
    createTestUser({ name: "Test Admin", role: "ADMIN" });

export const registerUser = async (overrides = {}) => {
    const payload = {
        name: "API User",
        email: uniqueEmail("api"),
        password: "Password123",
        ...overrides
    };

    const res = await request(app).post("/register").send(payload);

    if (res.body && res.body.user && res.body.user.id) {
        trackUser(res.body.user.id);
    }

    return { res, payload };
};

export const loginUser = (email, password) =>
    request(app).post("/login").send({ email, password });

export const authHeader = (accessToken) => ({
    Authorization: `Bearer ${accessToken}`
});

export { trackUser, trackDevice, trackCrop };

// ---------------------------------------------------------------------------
// Token helper (avoids creating a refresh-token session just to authenticate).
// ---------------------------------------------------------------------------
export const accessTokenFor = (user) => generateAccessToken(user);

export const createUserWithToken = async (opts = {}) => {
    const { user, email, password } = await createTestUser(opts);
    return { user, email, password, token: generateAccessToken(user) };
};

// ---------------------------------------------------------------------------
// Direct database fixtures (used for setup only; the endpoint under test is
// always exercised through the real HTTP layer).
// ---------------------------------------------------------------------------
export const createFarm = async (userId, overrides = {}) => {
    return db.orm.public.Farm.create({
        userId: Number(userId),
        name: "Fixture Farm",
        ...overrides
    });
};

export const createField = async (farmId, overrides = {}) => {
    return db.orm.public.Field.create({
        farmId: Number(farmId),
        name: "Fixture Field",
        ...overrides
    });
};

export const createCrop = async (overrides = {}) => {
    const crop = await db.orm.public.Crop.create({
        name: "Fixture Crop",
        ...overrides
    });
    trackCrop(crop.id);
    return crop;
};

export const createDevice = async (overrides = {}) => {
    const device = await db.orm.public.Devices.create({
        device_uid: uniqueDeviceUid(),
        name: "Fixture Device",
        ...overrides
    });
    trackDevice(device.id);
    return device;
};
