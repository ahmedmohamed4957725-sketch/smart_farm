import dotenv from "dotenv";
import { defineConfig } from "vitest/config";

// Load .env so we can read the dedicated test database URL.
dotenv.config();

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
    throw new Error(
        "TEST_DATABASE_URL is not set. Add it to .env before running the test suite."
    );
}

// Guardrail: never let the test suite run against the production database.
if (testDatabaseUrl === process.env.DATABASE_URL) {
    throw new Error(
        "Refusing to run tests: TEST_DATABASE_URL must differ from DATABASE_URL (production)."
    );
}

export default defineConfig({
    test: {
        environment: "node",
        // Shared environment wiring + database fixtures/cleanup for every test file.
        setupFiles: ["./Tests/setup.js"],
        include: ["Tests/**/*.test.js"],
        testTimeout: 30000,
        hookTimeout: 60000,
        // Run test files sequentially so database fixtures never race each other.
        fileParallelism: false,
        coverage: {
            provider: "v8",
            reportsDirectory: "./coverage",
            reporter: ["text", "json-summary", "html"],
            include: [
                "Modules/**/*.js",
                "Utils/**/*.js",
                "Middleware/**/*.js",
                "Config/**/*.js"
            ],
            exclude: [
                "**/node_modules/**",
                "src/prisma/generated/**",
                "**/*.route.js",
                "Config/swagger.js"
            ]
        },
        // Forced onto the isolated test database before any app module (and therefore
        // src/prisma/db.ts) is imported.
        env: {
            NODE_ENV: "test",
            DATABASE_URL: testDatabaseUrl
        }
    }
});
