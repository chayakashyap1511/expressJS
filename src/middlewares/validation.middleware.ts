import httpStatus from "http-status";
import Joi, { ObjectSchema, ValidationError, ValidationErrorItem } from "joi";
import { NextFunction, Request, Response } from "express";
import pick from "../lib/pick";
import ApiError from "../lib/ApiError";

type ValidationSchema = {
    [key in 'body' | 'query' | 'params']?: ObjectSchema;
};
const validate = (schema: ValidationSchema) => (req: Request, res: Response, next: NextFunction) => {
    const validSchema = pick(schema, ['params', 'query', 'body']);
    const obj = pick(req, Object.keys(validSchema));
    const { value, error } = Joi.compile(validSchema)
        .prefs({ errors: { label: 'key' }, abortEarly: false })
        .validate(obj);
    if (error) {
        const errorMessage = error.details.map((details: ValidationErrorItem) => details.message).join(', ');
        return next(new ApiError(httpStatus.BAD_REQUEST, errorMessage));
    }
    Object.assign(req, value);
    return next();
};

export default validate;
