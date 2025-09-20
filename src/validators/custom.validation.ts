import Joi from 'joi';
import { ObjectId } from 'mongodb';

// Password validation: min 8 chars, at least 1 letter and 1 number
export const password: Joi.CustomValidator<string> = (value, helpers) => {
    if (value.length < 8) {
        return helpers.error('minPassword');
    }
    if (!/\d/.test(value) || !/[a-zA-Z]/.test(value)) {
        return helpers.error('customPassword');
    }
    return value;
};

// Custom error messages for password
export const passwordCustomMessages: Joi.LanguageMessages = {
    minPassword: '{{#label}} must be at least 8 characters',
    customPassword: '{{#label}} must contain at least 1 letter and 1 number',
};

// MongoDB ObjectId validation
export const isValidMongoDBObjectId: Joi.CustomValidator<string> = (value, helpers) => {
    if (!ObjectId.isValid(value)) {
        return helpers.error('invalidObjectId');
    }
    return value;
};

// Custom error messages for ObjectId
export const isValidMongoDBObjectIdCustomMessages: Joi.LanguageMessages = {
    invalidObjectId: '{{#label}} must be a valid MongoDB ObjectId',
};
