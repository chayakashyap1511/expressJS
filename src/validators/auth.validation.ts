import Joi from 'joi';
import { isValidMongoDBObjectId, isValidMongoDBObjectIdCustomMessages, password, passwordCustomMessages, } from './custom.validation';

const register = {
    body: Joi.object().keys({
        name: Joi.string().required().min(2),
        email: Joi.string().email().required(),
        password: Joi.string().required().custom(password).messages(passwordCustomMessages),
        // password: Joi.string()
        //     .min(8)
        //     .pattern(new RegExp('^(?=.*[A-Za-z])(?=.*[0-9])'))
        //     .required()
        //     .label('Password')
        //     .messages({
        //         'string.min': '{{#label}} must be at least 8 characters',
        //         'string.pattern.base': '{{#label}} must contain at least 1 letter and 1 number',
        //         'any.required': '{{#label}} is required',
        //     }),
        role: Joi.string().optional().valid('USER', 'ADMIN'),
    }),
};

const login = {
    body: Joi.object().keys({
        email: Joi.string().required(),
        password: Joi.string().required().custom(password).messages(passwordCustomMessages),
    }),
};

const changePassword = {
    body: Joi.object().keys({
        oldPassword: Joi.string().required(),
        newPassword: Joi.string().required().custom(password).messages(passwordCustomMessages),
    }),
};

const verifyOTP = {
    body: Joi.object().keys({
        userId: Joi.required().custom(isValidMongoDBObjectId).messages(isValidMongoDBObjectIdCustomMessages),
        otp: Joi.string().required().length(6),
    }),
};

const logout = {
    body: Joi.object().keys({
        refreshToken: Joi.string().required(),
    }),
};

const refreshTokens = {
    body: Joi.object().keys({
        refreshToken: Joi.string().required(),
    }),
};

const forgotPassword = {
    body: Joi.object().keys({
        email: Joi.string().email().required(),
    }),
};

const resetPassword = {
    body: Joi.object().keys({
        email: Joi.string().email().required(),
        otp: Joi.string().required().length(6),
        newPassword: Joi.string().required().custom(password).messages(passwordCustomMessages),
    }),
};

const resendOtp = {
    body: Joi.object().keys({
        email: Joi.string().email().required(),
    }),
};

const authValidation = {
    register,
    login,
    changePassword,
    verifyOTP,
    logout,
    refreshTokens,
    forgotPassword,
    resetPassword,
    resendOtp,
};


export default authValidation;