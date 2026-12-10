
const validateAiResult = (req, res, next) => {
    const {
        id,
        status,
        diseaseName,
        confidence,
        modelVersion,
        result,
    } = req.body;

    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        return res.status(400).json({
            message: "Invalid id",
        });
    }

    if (!["COMPLETED", "FAILED"].includes(status)) {
        return res.status(400).json({
            message: "Invalid status",
        });
    }

    if (status === "COMPLETED") {
        if (
            typeof diseaseName !== "string" ||
            !diseaseName.trim()
        ) {
            return res.status(400).json({
                message: "diseaseName is required",
            });
        }

        if (
            typeof confidence !== "number" ||
            confidence < 0 ||
            confidence > 1
        ) {
            return res.status(400).json({
                message: "confidence must be between 0 and 1",
            });
        }

        if (
            result === null ||
            typeof result !== "object" ||
            Array.isArray(result)
        ) {
            return res.status(400).json({
                message: "Invalid AI result",
            });
        }
    }

    next();
};

export default validateAiResult;
