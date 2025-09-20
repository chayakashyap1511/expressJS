import Joi from 'joi';
import { password, passwordCustomMessages } from './custom.validation';

export const createUserValidation = {
    body: Joi.object().keys({
        name: Joi.string().required().label('Name'),
        email: Joi.string().email().required().label('Email'),
        password: Joi.string().required().custom(password).messages(passwordCustomMessages),
        role: Joi.string().optional().valid('USER', 'ADMIN').label('Role'),
    }),
};

export const updateUserValidation = {
    body: Joi.object().keys({
        name: Joi.string().optional().label('Name'),
        email: Joi.string().email().optional().label('Email'),
        password: Joi.string().optional().custom(password).messages(passwordCustomMessages),
        role: Joi.string().optional().valid('USER', 'ADMIN').label('Role'),
    }),
};

export const updateMyProfileValidation = {
    body: Joi.object().keys({
        name: Joi.string().optional().label('Name'),
        email: Joi.string().email().optional().label('Email'),
        password: Joi.string().optional().custom(password).messages(passwordCustomMessages),
    }),
};


const userValidation = {
    createUserValidation,
    updateUserValidation,
    updateMyProfileValidation,
};


export default userValidation;