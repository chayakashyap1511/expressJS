import express from 'express';
import dotenv from 'dotenv';
import session from 'express-session';
import passport from 'passport';
import { morganLogger } from './src/middlewares/logger.middleware';
import './src/config/passport-setup';
import authRoutes from './src/routes/auth.routes';
import userRoutes from './src/routes/user.routes';
import { errorConverter, errorHandler } from '@/middlewares/error.middleware';
import ApiError from '@/lib/ApiError';
import httpStatus from "http-status";

dotenv.config();

const app = express();

app.use(morganLogger);

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback-secret',
    resave: false,
    saveUninitialized: true,
}));

app.use(passport.initialize());
app.use(passport.session());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use((req, res, next) => {
    next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// convert error to ApiError, if needed
app.use(errorConverter);

// handle error
app.use(errorHandler);

export default app;