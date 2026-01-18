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
 * Generate a 6-digit OTP code
 * @returns {string} 6-digit OTP
 */
export function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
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

/**
 * Send OTP email for email change verification
 * @param {string} newEmail - New email address
 * @param {string} otpCode - 6-digit OTP code
 * @param {string} userName - User's display name or username
 */
export async function sendEmailChangeOTP(newEmail, otpCode, userName) {
    const mailOptions = {
        from: process.env.FROM_EMAIL,
        to: newEmail,
        subject: 'Xác thực thay đổi email',
        html: `
            <h1>Xin chào ${userName}!</h1>
            <p>Bạn đã yêu cầu thay đổi email cho tài khoản của mình.</p>
            <p>Vui lòng sử dụng mã OTP bên dưới để xác thực email mới:</p>
            <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
                <h2 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px; margin: 0;">${otpCode}</h2>
            </div>
            <p>Mã OTP này sẽ hết hạn sau <strong>15 phút</strong>.</p>
            <p>Nếu bạn không thực hiện thao tác này, vui lòng bỏ qua email này và kiểm tra bảo mật tài khoản của bạn.</p>
        `,
        text: `
            Xin chào ${userName}!
            
            Bạn đã yêu cầu thay đổi email cho tài khoản của mình.
            
            Mã OTP của bạn là: ${otpCode}
            
            Mã này sẽ hết hạn sau 15 phút.
            
            Nếu bạn không thực hiện thao tác này, vui lòng bỏ qua email này.
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Email change OTP sent to:', newEmail);
    } catch (error) {
        console.error('Error sending email change OTP:', error);
        throw new Error('Failed to send email change OTP');
    }
}

export default {
    generateVerificationToken,
    generateOTP,
    sendVerificationEmail,
    sendEmailChangeOTP,
};
