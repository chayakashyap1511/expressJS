export const getVerificationEmailContent = (otpCode: string) => {
    const subject = 'Verify Your Email Address';
    const text = ``;
    const html = `<p>Your OTP for verification is: <strong>${otpCode}</strong></p>`;
    return { subject, text, html };
};

export const getPasswordResetEmailContent = (otpCode: string) => {
    const subject = 'Password Reset OTP';
    const text = ``;
    const html = `<p>Your OTP for password reset is: <strong>${otpCode}</strong></p>`;
    return { subject, text, html };
};
