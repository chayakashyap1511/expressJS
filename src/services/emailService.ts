import formData from 'form-data';
import Mailgun from 'mailgun.js';

const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN!;
const MAILGUN_SENDER_EMAIL = process.env.MAILGUN_SENDER_EMAIL!;
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY!;

const mailgun = new Mailgun(formData);
const mg = mailgun.client({
    username: 'api',
    key: MAILGUN_API_KEY,
});

export const sendEmail = async (to: string, subject: string, text: string, html: string) => {
    const data = {
        from: MAILGUN_SENDER_EMAIL,
        to: to,
        subject: subject,
        text: text,
        html: html,
    };

    try {
        const response = await mg.messages.create(MAILGUN_DOMAIN, data);
        console.log('Sent', response);
        return response;
    } catch (error) {
        console.error('Error', error);
    }
};
