import prisma from '../lib/db';
import bcrypt from 'bcryptjs';

export async function findUserById(id: string) {
    return await prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            isVerified: true,
            profilePicture: true,
            created_at: true,
            updated_at: true
        }
    });
}

export async function isEmailTaken(email: string, excludeUserId: string | null = null) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return false;
    if (excludeUserId && user.id.toString() === excludeUserId.toString()) {
        return false;
    }
    return true;
}

export async function hashPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
}

export const isPasswordMatch = async (password: string, userPassword: string) => {
    return bcrypt.compare(password, userPassword);
};