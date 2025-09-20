import { Router } from 'express';
const router: Router = Router();
import passport from 'passport';
import authMiddleware from '../middlewares/auth.middleware';
import {
    register,
    verifyOtp,
    login,
    changePassword,
    forgotPassword,
    resetPassword,
    resendOtp,
    googleCallback,
    googleLogin,
    getGoogleUrl
} from '../controllers/auth.controller';
import validate from '../middlewares/validation.middleware';
import authValidation from '../validators/auth.validation';

router.post('/register', validate(authValidation.register), register);
router.post('/verify-otp', validate(authValidation.verifyOTP), verifyOtp);
router.post('/login', validate(authValidation.login), login);
router.post('/resend-otp', validate(authValidation.resendOtp), resendOtp);
router.post('/change-password', authMiddleware(), validate(authValidation.changePassword), changePassword);
router.post('/forgot-password', validate(authValidation.forgotPassword), forgotPassword);
router.post('/reset-password', validate(authValidation.resetPassword), resetPassword);

// Code Exchange
router.get("/google", getGoogleUrl);      // Google auth URL bhejne ke liye
router.post('/google/login', googleLogin);


// Passport
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { session: false }), googleCallback);

export default router;