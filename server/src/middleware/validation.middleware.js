import { body, validationResult } from 'express-validator';

/**
 * Validation rules for user registration
 */
export const registerValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email là bắt buộc')
        .isEmail().withMessage('Email không đúng định dạng')
        .normalizeEmail(),

    body('username')
        .trim()
        .notEmpty().withMessage('Username là bắt buộc')
        .isLength({ min: 3, max: 50 }).withMessage('Username phải từ 3-50 ký tự')
        .matches(/^[a-zA-Z0-9_-]+$/).withMessage('Username chỉ được chứa chữ, số, _ và -'),

    body('password')
        .notEmpty().withMessage('Password là bắt buộc')
        .isLength({ min: 8 }).withMessage('Password phải có ít nhất 8 ký tự')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
        .withMessage('Password phải có chữ hoa, chữ thường, số và ký tự đặc biệt (@$!%*?&)'),

    body('password_confirmation')
        .notEmpty().withMessage('Xác nhận password là bắt buộc')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Password confirmation không khớp'),

    body('display_name')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('Display name tối đa 100 ký tự')
];

/**
 * Middleware to handle validation errors
 * Must be called after validation rules
 */
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array().map(err => ({
                field: err.path,
                message: err.msg,
                value: err.value
            }))
        });
    }
    next();
};
