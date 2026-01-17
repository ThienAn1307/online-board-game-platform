import User from '../models/User.js';

/**
 * Middleware to check if user has verified their email
 * Use this on routes that require email verification
 * Should be called after authenticate middleware
 */
export async function checkEmailVerified(req, res, next) {
    try {
        // req.user is set by authenticate middleware
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (!user.verified_at) {
            return res.status(403).json({
                error: 'Email chưa được xác thực',
                message: 'Vui lòng kiểm tra email và xác thực tài khoản trước khi tiếp tục.'
            });
        }

        next();
    } catch (error) {
        next(error);
    }
}
