import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import prisma from '../lib/db';
import { User } from '@prisma/client';

passport.serializeUser((user: any, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
    try {
        const user = await prisma.user.findUnique({ where: { id } });
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

passport.use(
    new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: process.env.GOOGLE_CALLBACK_URL!
    }, async (accessToken: string, refreshToken: string, profile: Profile, done: (error: any, user?: any) => void) => {
        try {
            const currentUser = await prisma.user.findFirst({ where: { email: profile.emails![0].value } });

            if (currentUser) {
                if (currentUser.provider === 'google') {
                    return done(null, currentUser);
                } else {
                    return done(new Error('User already exists with a different provider.'));
                }
            } else {
                const newUser = await prisma.user.create({
                    data: {
                        provider: 'google',
                        providerId: profile.id,
                        name: profile.displayName,
                        email: profile.emails![0].value,
                        isVerified: true
                    }
                });
                return done(null, newUser);
            }
        } catch (error) {
            return done(error as Error);
        }
    })
);
