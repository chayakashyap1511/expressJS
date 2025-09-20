import httpStatus from 'http-status';
import ApiError from '@/lib/ApiError';
import { Request, Response } from 'express';
import prisma from '../lib/db';
import {
    findUserById,
    isEmailTaken,
    hashPassword,
} from "../helpers/userHelpers";

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, isActive: true, profilePicture: true } });
        res.status(200).json(users);
    } catch (error: any) {
        throw error;
    }
};

export const getUserById = async (req: Request, res: Response) => {
    try {
        const user = await findUserById(req.params.id);
        if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found");
        res.status(200).json(user);
    } catch (error: any) {
        throw error;
    }
};

export const getMe = async (req: Request, res: Response) => {
    try {
        const user = await findUserById((req as any).user.id);
        if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found");
        res.status(200).json(user);
    } catch (error: any) {
        throw error;
    }
};

export const createUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password, role } = req.body;

        if (await isEmailTaken(email)) {
            throw new ApiError(httpStatus.BAD_REQUEST, "User with this email already exists");
        }

        const hashedPassword = await hashPassword(password);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role || "USER",
            }
        });

        res.status(201).json({ message: 'User created successfully', user: { id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive } });

    } catch (error: any) {
        throw error;
    }
};

export const updateUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        let updateData = { ...req.body };

        const existingUser = await findUserById(id);
        if (!existingUser) {
            throw new ApiError(httpStatus.NOT_FOUND, "User not found");
        }

        if (updateData.email && await isEmailTaken(updateData.email, id)) {
            throw new ApiError(httpStatus.BAD_REQUEST, "Email already in use by another user");
        }

        if (updateData.password) {
            updateData.password = await hashPassword(updateData.password);
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
            select: { id: true, name: true, email: true, role: true, isActive: true, profilePicture: true }
        });

        res.status(200).json({ message: "User updated successfully", user });
    } catch (error: any) {
        throw error;
    }
};

export const updateProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        let updateData = { ...req.body };

        const existingUser = await findUserById(userId);
        if (!existingUser) {
            throw new ApiError(httpStatus.NOT_FOUND, "User not found");
        }

        if (updateData.email && await isEmailTaken(updateData.email, userId)) {
            throw new ApiError(httpStatus.BAD_REQUEST, "Email already in use by another user");
        }

        if (updateData.password) {
            updateData.password = await hashPassword(updateData.password);
        }

        const user = await prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: { id: true, name: true, email: true, role: true, isActive: true, profilePicture: true }
        });

        res.status(200).json({
            message: 'User updated successfully',
            user
        });
    } catch (error: any) {
        throw error;
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const userToDelete = await findUserById(req.params.id);
        if (!userToDelete) {
            throw new ApiError(httpStatus.NOT_FOUND, "User not found");
        }

        if ((req as any).user.role !== "ADMIN" && req.params.id !== (req as any).user.id) {
            throw new ApiError(httpStatus.FORBIDDEN, "Forbidden: You are not authorized to delete this user.");
        }

        await prisma.user.delete({ where: { id: req.params.id } });
        res.status(200).json({ message: "User deleted successfully" });
    } catch (error: any) {
        throw error;
    }
};

export const toggleUserStatus = async (req: Request, res: Response) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.params.id } });
        if (!user) {
            throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.params.id },
            data: { isActive: !user.isActive },
            select: { id: true, name: true, email: true, role: true, isActive: true, profilePicture: true }
        });

        res.status(200).json({ message: 'User status updated successfully', user: updatedUser });
    } catch (error: any) {
        throw error;
    }
};

export const updateProfilePic = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };

        if (!files || !files.profilePicture) {
            throw new ApiError(httpStatus.BAD_REQUEST, "No file uploaded.");
        }

        const profilePicturePath = files.profilePicture[0].relativePath;

        const user = await prisma.user.update({
            where: { id: userId },
            data: { profilePicture: profilePicturePath },
            select: { id: true, name: true, email: true, role: true, isActive: true, profilePicture: true }
        });

        res.status(200).json({ message: "Profile updated successfully", user });

    } catch (error: any) {
        throw error;
    }
};
