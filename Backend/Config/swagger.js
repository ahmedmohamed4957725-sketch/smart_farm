
import dotenv from "dotenv";
dotenv.config();

import swaggerJsdoc from "swagger-jsdoc";
import path from "node:path";

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Smart Farm API",
            version: "1.0.0",
            description: "API Documentation for Smart Farm Management System"
        },

        servers: [
            {
                url: process.env.BASE_URL || "http://localhost:3000",
                description: "Smart Farm API Server"
            }
        ],

        // Shared, reusable building blocks for every module.
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Send the JWT access token as: `Authorization: Bearer <token>`"
                }
            },
            schemas: {
                ErrorResponse: {
                    type: "object",
                    properties: {
                        message: {
                            type: "string",
                            example: "Something went wrong"
                        }
                    }
                },
                AuthUser: {
                    type: "object",
                    properties: {
                        id: {
                            type: "string",
                            example: "1"
                        },
                        name: {
                            type: "string",
                            example: "Ahmed Mohamed"
                        },
                        email: {
                            type: "string",
                            format: "email",
                            example: "ahmed@example.com"
                        },
                        role: {
                            type: "string",
                            nullable: true,
                            example: "USER"
                        }
                    }
                },
                Pagination: {
                    type: "object",
                    properties: {
                        currentPage: {
                            type: "integer",
                            example: 1
                        },
                        limit: {
                            type: "integer",
                            example: 20
                        },
                        totalRecords: {
                            type: "integer",
                            example: 137
                        },
                        totalPages: {
                            type: "integer",
                            example: 7
                        },
                        hasNextPage: {
                            type: "boolean",
                            example: true
                        },
                        hasPreviousPage: {
                            type: "boolean",
                            example: false
                        }
                    }
                }
            }
        }
    },

    apis: [
        path.resolve(process.cwd(), "Modules/**/*.route.js").replace(/\\/g, "/")
    ]
};

const swaggerSpec = swaggerJsdoc(options);

console.log("Swagger registered paths:", Object.keys(swaggerSpec.paths));

export default swaggerSpec;
