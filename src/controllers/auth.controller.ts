import config from '@/config';
import httpStatus from 'http-status';
import ApiError from '@/lib/ApiError';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../lib/db';
import { sendEmail } from '../services/emailService';
import { getVerificationEmailContent, getPasswordResetEmailContent } from '../templates/emailTemplates';
import { hashPassword, isPasswordMatch } from '@/helpers/userHelpers';
import { OAuth2Client } from 'google-auth-library';

const oauthClient = new OAuth2Client({
    clientId: config.google.clientId,
    clientSecret: config.google.clientSecret,
    redirectUri: config.google.redirectUri,
});

const JWT_SECRET = config.jwt.secret;
const JWT_EXPIRES_IN = config.jwt.expiresIn;
const JWT_REFRESH_SECRET = config.jwt.refreshSecret;
const JWT_REFRESH_EXPIRES_IN = config.jwt.refreshExpiresIn;

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'User with this email already exists.');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await hashPassword(password);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            }
        });

        const otpCode = crypto.randomInt(100000, 999999).toString();
        await prisma.otp.create({
            data: {
                otp: otpCode,
                userId: newUser.id,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000),
            }
        });

        const { subject: verificationSubject, text: verificationText, html: verificationHtml } = getVerificationEmailContent(otpCode);
        // await sendEmail(newUser.email, verificationSubject, verificationText, verificationHtml);

        res.status(201).json({
            message: 'User registered successfully. Please check your email for the OTP.',
            userId: newUser.id
        });

    } catch (error: any) {
        throw error;
    }
};

export const verifyOtp = async (req: Request, res: Response) => {
    try {
        const { userId, otp } = req.body || {};
        const otpDoc = await prisma.otp.findFirst({ where: { userId, otp } });

        if (!otpDoc) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid OTP.');
        }

        if (otpDoc.expiresAt < new Date()) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'OTP has expired.');
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new ApiError(httpStatus.NOT_FOUND, 'User not found.');
        }

        await prisma.user.update({
            where: { id: userId },
            data: { isVerified: true }
        });

        await prisma.otp.delete({ where: { id: otpDoc.id } });

        res.status(200).json({ message: 'User verified successfully.' });

    } catch (error: any) {
        throw error;
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid credentials.');
        }

        if (!user.password) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid credentials.');
        }

        const isMatch = await isPasswordMatch(password, user.password);

        if (!isMatch) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid credentials.');
        }

        if (!user.isVerified) {
            await prisma.otp.deleteMany({ where: { userId: user.id } });
            const otpCode = crypto.randomInt(100000, 999999).toString();
            await prisma.otp.create({
                data: {
                    otp: otpCode,
                    userId: user.id,
                    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
                }
            });

            const { subject: verificationSubject, text: verificationText, html: verificationHtml } = getVerificationEmailContent(otpCode);
            await sendEmail(user.email, verificationSubject, verificationText, verificationHtml);

            throw new ApiError(httpStatus.FORBIDDEN, 'Please check your email for the OTP.');
        }

        const payload = {
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            },
        };

        const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as any });
        const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN as any });

        res.status(200).json({
            message: 'Login successful',
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            }
        });


    } catch (error: any) {
        throw error;
    }
};

export const changePassword = async (req: Request, res: Response) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const userId = (req as any).user.id;

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new ApiError(httpStatus.NOT_FOUND, 'User not found.');
        }

        if (!user.password) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid credentials.');
        }

        const isMatch = await isPasswordMatch(oldPassword, user.password);

        if (!isMatch) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid old password.');
        }

        const hashedPassword = await hashPassword(newPassword);
        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword }
        });

        res.status(200).json({ message: 'Password changed successfully.' });
    } catch (error: any) {
        throw error;
    }
};

export const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            throw new ApiError(httpStatus.NOT_FOUND, 'User not found.');
        }

        if (!user.isVerified) {
            throw new ApiError(httpStatus.FORBIDDEN, 'Please verify your email before resetting password.');
        }

        const otpCode = crypto.randomInt(100000, 999999).toString();
        await prisma.otp.create({
            data: {
                otp: otpCode,
                userId: user.id,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        });

        const { subject: resetSubject, text: resetText, html: resetHtml } = getPasswordResetEmailContent(otpCode);
        await sendEmail(user.email, resetSubject, resetText, resetHtml);

        res.status(200).json({ message: 'OTP sent to your email.', userId: user.id });
    } catch (error: any) {
        throw error;
    }
};

export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { email, otp, newPassword } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new ApiError(httpStatus.NOT_FOUND, 'User not found.');
        }

        const otpDoc = await prisma.otp.findFirst({ where: { userId: user.id, otp } });

        if (!otpDoc) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid OTP.');
        }

        if (otpDoc.expiresAt < new Date()) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'OTP has expired.');
        }

        const hashedPassword = await hashPassword(newPassword);
        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        });

        await prisma.otp.delete({ where: { id: otpDoc.id } });

        res.status(200).json({ message: 'Password has been reset successfully.' });
    } catch (error: any) {
        throw error;
    }
};

export const resendOtp = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            throw new ApiError(httpStatus.NOT_FOUND, 'User with this email does not exist.');
        }

        if (user.isVerified) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'This account is already verified.');
        }

        await prisma.otp.deleteMany({ where: { userId: user.id } });

        const otpCode = crypto.randomInt(100000, 999999).toString();
        await prisma.otp.create({
            data: {
                otp: otpCode,
                userId: user.id,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000),
            }
        });

        const { subject, text, html } = getVerificationEmailContent(otpCode);
        await sendEmail(user.email, subject, text, html);

        res.status(200).json({ message: 'A new OTP has been sent to your email.' });

    } catch (error: any) {
        throw error;
    }
};





















function generateTokens(user: any) {
    const payload = {
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
        },
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as any });
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN as any });

    return { accessToken, refreshToken };
}

// Code Exchange Flow

// Step 1: Frontend ke liye Google Auth URL generate karo
export const getGoogleUrl = (req: Request, res: Response) => {
    const redirectUri = config.google.redirectUri; // frontend callback
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${config.google.clientId}&redirect_uri=${redirectUri}&response_type=code&scope=openid%20email%20profile&access_type=offline`;

    res.json({ url });
};



// Step 2: Frontend se code aayega, backend verify karega
export const googleLogin = async (req: Request, res: Response) => {
    try {
        const { code } = req.body;
        if (!code) {
            throw new ApiError(httpStatus.UNAUTHORIZED, 'Missing authorization code');
        }

        // Exchange code for tokens
        const { tokens } = await oauthClient.getToken(code);
        const { id_token } = tokens;

        if (!id_token) {
            throw new ApiError(httpStatus.UNAUTHORIZED, 'Google authentication failed: Missing ID token');
        }

        // Verify id_token
        const ticket = await oauthClient.verifyIdToken({
            idToken: id_token,
            audience: config.google.clientId,
        });

        const payload = ticket.getPayload();
        if (!payload || !payload.sub || !payload.email) {
            throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid Google token payload');
        }

        // Find or create user
        let user = await prisma.user.findUnique({ where: { email: payload.email } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    email: payload.email,
                    name: payload.name || '',
                    provider: 'google',
                    providerId: payload.sub,
                    isVerified: true,
                },
            });
        }

        const { accessToken, refreshToken } = generateTokens(user);

        res.status(200).json({
            message: 'Google login successful',
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        });
    } catch (err: any) {
        console.error(err);
        res.status(500).json({ message: 'Google login failed', error: err.message });
    }
};




export const googleCallback = (req: Request, res: Response) => {
    const user = (req as any).user;
    const payload = {
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
        },
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as any });
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN as any });

    res.status(200).json({
        message: 'Login successful',
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        }
    });
};

