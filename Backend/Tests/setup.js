import dotenv from "dotenv";
import { afterAll } from "vitest";

// ---------------------------------------------------------------------------
// Environment wiring (runs before any application module is loaded)
// ---------------------------------------------------------------------------
dotenv.config();

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
    throw new Error(
        "TEST_DATABASE_URL is not set. Add it to .env before running the test suite."
    );
}

// The production-vs-test guard lives in vitest.config.js (where the original
// production DATABASE_URL is still visible). Here we force the isolated test
// database. src/prisma/db.ts reads process.env.DATABASE_URL at import time and
// vitest.config.js already injects it, so this is just a belt-and-braces check.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = testDatabaseUrl;

// ---------------------------------------------------------------------------
// Shared tracking of records created by the tests.
// Only these ids are ever deleted; production rows are never touched.
// ---------------------------------------------------------------------------
export const trackedUserIds = new Set();
export const trackedDeviceIds = new Set();
export const trackedCropIds = new Set();

export const trackUser = (id) => {
    if (id !== undefined && id !== null) trackedUserIds.add(Number(id));
    return id;
};

export const trackDevice = (id) => {
    if (id !== undefined && id !== null) trackedDeviceIds.add(Number(id));
    return id;
};

export const trackCrop = (id) => {
    if (id !== undefined && id !== null) trackedCropIds.add(Number(id));
    return id;
};

const safeDelete = async (label, fn) => {
    try {
        await fn();
    } catch (err) {
        console.error(`[test-cleanup] failed to delete ${label}:`, err.message);
    }
};

// Runs once per test file. The database module is imported lazily so that pure
// unit tests (which create no records) never open a database connection.
afterAll(async () => {
    const total =
        trackedUserIds.size + trackedDeviceIds.size + trackedCropIds.size;

    if (total === 0) return;

    let db;
    try {
        ({ db } = await import("../src/prisma/db.ts"));
    } catch (err) {
        console.error("[test-cleanup] could not load the database client:", err.message);
        return;
    }

    for (const id of trackedDeviceIds) {
        await safeDelete(`device ${id}`, () =>
            db.orm.public.Devices.where({ id }).delete()
        );
    }

    for (const id of trackedCropIds) {
        await safeDelete(`crop ${id}`, () =>
            db.orm.public.Crop.where({ id }).delete()
        );
    }

    // Deleting a user cascades to their farms, fields, refresh tokens and
    // password reset tokens (see src/prisma/contract.prisma).
    for (const id of trackedUserIds) {
        await safeDelete(`user ${id}`, () =>
            db.orm.public.Users.where({ id }).delete()
        );
    }

    trackedDeviceIds.clear();
    trackedCropIds.clear();
    trackedUserIds.clear();
});
