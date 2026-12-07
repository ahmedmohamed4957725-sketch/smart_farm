import dotenv from "dotenv";
dotenv.config();
import express from "express";
import bodyParser from "body-parser";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./Config/swagger.js";

import { globalErrorHandler } from "./Utils/globalErrorHandler.js";

import authRouter from "./Modules/Authentication/auth.route.js";
import farmRouter from "./Modules/Farm/farm.route.js";
import fieldRouter from "./Modules/Field/field.route.js";
import cropRouter from "./Modules/Crop/crop.route.js";
import deviceRouter from "./Modules/Device/device.route.js";
import adminRouter from "./Modules/Admin/admin.route.js";
import sensorReadingRouter from "./Modules/Sensor_Reading/SensorReading.route.js";



const app = express();


app.use(express.json());

app.use(bodyParser.urlencoded({ extended: true }));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/",
    authRouter,
    farmRouter,
    fieldRouter,
    cropRouter,
    deviceRouter,
    adminRouter,
    sensorReadingRouter
   );

// Centralized error handler — MUST be registered after all routes.
app.use(globalErrorHandler);


export default app;
