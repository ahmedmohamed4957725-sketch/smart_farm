import dotenv from "dotenv";
dotenv.config();
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
    },
});

export const sendResetCode = async (email, code) => {
    await transporter.sendMail({
        from: `"Smart Farm" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Smart Farm - Password Reset Code",
        html: `
            <h2>Password Reset</h2>
            <p>Your verification code is:</p>
            <h1>${code}</h1>
            <p>This code expires in 5 minutes.</p>
            <p>If you did not request this, ignore this email.</p>
        `,
    });
};
