import Joi from 'joi';
import { config } from "dotenv";
config();

const envSchema = Joi.object().keys({
    NODE_ENV: Joi.string().valid("development", "production").default("development"),
    PORT: Joi.number().default(3001),
    DATABASE_URL: Joi.string().required(),
    JWT_SECRET: Joi.string().required(),
    JWT_EXPIRES_IN: Joi.string().required(),
    JWT_REFRESH_SECRET: Joi.string().required(),
    JWT_REFRESH_EXPIRES_IN: Joi.string().required(),
    MAILGUN_API_KEY: Joi.string().required(),
    MAILGUN_DOMAIN: Joi.string().required(),
    MAILGUN_SENDER_EMAIL: Joi.string().required(),
    GOOGLE_CLIENT_ID: Joi.string().required(),
    GOOGLE_CLIENT_SECRET: Joi.string().required(),
    GOOGLE_CALLBACK_URL: Joi.string().required(),
    }).unknown();

const { value: envVars, error } = envSchema
    .prefs({ errors: { label: "key" } })
    .validate(process.env);

if (error) {
    throw new Error(`Config validation error: ${error.message}`);
}

export const env = envVars;
