
import crypto from "node:crypto";

const verifyAiCallback = (req, res, next) => {
    const secret = process.env.AI_CALLBACK_SECRET;
    const receivedSecret = req.headers["x-ai-callback-secret"];

    if (!secret) {
        return res.status(500).json({
            message: "AI callback secret is not configured",
        });
    }

    if (
        typeof receivedSecret !== "string" ||
        receivedSecret.length !== secret.length
    ) {
        return res.status(401).json({
            message: "Unauthorized AI callback",
        });
    }

    const isValid = crypto.timingSafeEqual(
        Buffer.from(receivedSecret),
        Buffer.from(secret)
    );

    if (!isValid) {
        return res.status(401).json({
            message: "Unauthorized AI callback",
        });
    }

    next();
};

export default verifyAiCallback;
