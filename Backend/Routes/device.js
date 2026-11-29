import express from "express";

import {
    verifyToken
} from "../Middleware/authMiddleware.js";


import {
    getDeviceofFaild,
    registerDevice,
    connectDevice,
    disconnectDevice
} from "../Controller/deviceController.js";
const router = express.Router();

router.get("/field/:fieldId/getdevice", verifyToken, getDeviceofFaild);
router.post("/device/registerdevice", verifyToken, registerDevice);
router.post("/field/:fieldId/connectdevice", verifyToken, connectDevice);
router.delete("/field/:fieldId/device/:deviceId/disconnectdevice", verifyToken, disconnectDevice);

export default router;