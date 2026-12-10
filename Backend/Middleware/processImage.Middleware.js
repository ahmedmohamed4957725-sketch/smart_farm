
import sharp from "sharp";

const processImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Plant image is required",
            });
        }

        const processedBuffer = await sharp(req.file.buffer)
            .rotate()
            .resize({
                width: 1024,
                height: 1024,
                fit: "inside",
                withoutEnlargement: true,
            })
            .jpeg({
                quality: 80,
                mozjpeg: true,
            })
            .toBuffer();

        req.processedImage = {
            buffer: processedBuffer,
            mimetype: "image/jpeg",
            size: processedBuffer.length,
        };

        next();
    } catch (error) {
        next(error);
    }
};

export default processImage;
