import { env } from "./env";

export default {
    env: env.NODE_ENV,
    port: env.PORT,
    jwt: {
        secret: env.JWT_SECRET,
        expiresIn: env.JWT_EXPIRES_IN,
        refreshSecret: env.JWT_REFRESH_SECRET,
        refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
    },
    mailgun: {
        apiKey: env.MAILGUN_API_KEY,
        domain: env.MAILGUN_DOMAIN,
        sender: env.MAILGUN_SENDER_EMAIL,
    },
    google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        redirectUri: env.GOOGLE_CALLBACK_URL,
    },
    uploads: {
        profilePicture: {
            size: 5 * 1024 * 1024, // 5 MB
        }
    },
    mimetypes: {
        images: ['image/jpeg', 'image/png'],
    }
}
