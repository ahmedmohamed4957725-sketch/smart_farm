import { db } from "../../src/prisma/db.ts";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
    generateAccessToken,
    generateRefreshToken
} from "../../Utils/generateToken.js";
import { asyncHandler } from "../../Utils/asyncHandler.js";
import ApiError from "../../Utils/ApiError.js";
import { sendResponse } from "../../Utils/responseHandler.js";


const saltRounds = 10;

//create new admin 
export const createAdmin = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    //role = role.toUpperCase();
    if (!name || !email || !password || !role) {
        throw new ApiError(400, "All fields are required");
    }

    //check if email already exists
    const user = await db.orm.public.Users.first({
        email
    });
    if (user) {
        throw new ApiError(400, "Email already exists");
    }
    //create admin
    const admin = await db.orm.public.Users.create({
        name,
        email,
        password: await bcrypt.hash(password, saltRounds),
        role: role.toUpperCase()
    });

    //generate access token and refresh token
    const accessToken = generateAccessToken(admin);
    const refreshToken = generateRefreshToken(admin);

    return sendResponse(res, 201, "Admin created successfully", {
        admin: {
            id: String(admin.id),
            name: admin.name,
            email: admin.email,
            role: admin.role || null
        },
        accessToken,
        refreshToken
    });
});


//get all users

export const getAllUsers = asyncHandler(async (req, res) => {
    const users = await db.orm.public.Users.all();
    const userCount = users.length;

    return sendResponse(res, 200, "Users retrieved successfully", {
        users: users.map(user => ({
            id: String(user.id),
            name: user.name,
            email: user.email,
            role: user.role || null
        })),
        userCount
    });
});

//get all farms

export const getAllFarms = asyncHandler(async (req, res) => {
    const farms = await db.orm.public.Farms.findMany();

    return sendResponse(res, 200, "Farms retrieved successfully", {
        farms
    });
});

//get all fields

export const getAllFields = asyncHandler(async (req, res) => {
    const fields = await db.orm.public.Fields.findMany();

    return sendResponse(res, 200, "Fields retrieved successfully", {
        fields
    });
});

// admin actions 

