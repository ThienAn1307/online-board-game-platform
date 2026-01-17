import nodemailer from 'nodemailer';
import crypto from 'crypto';

// Create transporter from environment config
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * Generate a secure verification token
 * @returns {string} 64-character hex string
 */
export function generateVerificationToken() {
    return crypto.randomBytes(32).toString('hex');
}

/**
 * Send verification email to user
 * @param {Object} user - User object with email, display_name, username
 * @param {string} token - Verification token
 */
export async function sendVerificationEmail(user, token) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    const mailOptions = {
        from: process.env.FROM_EMAIL,
        to: user.email,
        subject: 'Xác thực tài khoản của bạn',
        html: `
            <h1>Xin chào ${user.display_name || user.username}!</h1>
            <p>Cảm ơn bạn đã đăng ký tài khoản. Vui lòng click vào link bên dưới để xác thực email của bạn:</p>
            <p><a href="${verificationUrl}" style="padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Xác thực Email</a></p>
            <p>Hoặc copy link này vào trình duyệt:</p>
            <p>${verificationUrl}</p>
            <p>Link này sẽ hết hạn sau 24 giờ.</p>
            <p>Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.</p>
        `,
        text: `
            Xin chào ${user.display_name || user.username}!
            
            Cảm ơn bạn đã đăng ký tài khoản. Vui lòng truy cập link bên dưới để xác thực email:
            
            ${verificationUrl}
            
            Link này sẽ hết hạn sau 24 giờ.
            
            Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Verification email sent to:', user.email);
    } catch (error) {
        console.error('Error sending verification email:', error);
        throw new Error('Failed to send verification email');
    }
}

export default {
    generateVerificationToken,
    sendVerificationEmail,
};
