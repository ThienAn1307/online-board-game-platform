/**
 * Swagger Authentication Middleware
 * Protects API documentation with Basic Authentication
 */

/**
 * Basic Authentication middleware for Swagger API Docs
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const basicAuth = (req, res, next) => {
    // Get credentials from environment variables
    const SWAGGER_USERNAME = process.env.SWAGGER_USERNAME || 'admin';
    const SWAGGER_PASSWORD = process.env.SWAGGER_PASSWORD || 'admin123';

    // Get the authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Basic ')) {
        // No auth header, request authentication
        res.setHeader('WWW-Authenticate', 'Basic realm="Swagger API Documentation"');
        return res.status(401).json({
            error: 'Authentication required',
            message: 'Please provide valid credentials to access API documentation',
        });
    }

    // Decode the base64 credentials
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
    const [username, password] = credentials.split(':');

    // Verify credentials
    if (username === SWAGGER_USERNAME && password === SWAGGER_PASSWORD) {
        // Authentication successful
        next();
    } else {
        // Invalid credentials
        res.setHeader('WWW-Authenticate', 'Basic realm="Swagger API Documentation"');
        return res.status(401).json({
            error: 'Authentication failed',
            message: 'Invalid username or password',
        });
    }
};

/**
 * Alternative: Session-based authentication for Swagger
 * Useful if you want to integrate with your existing JWT auth
 */
export const swaggerJWTAuth = (req, res, next) => {
    // Extract token from query parameter (for browser access)
    const token = req.query.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            error: 'Authentication required',
            message: 'Please provide a valid JWT token via ?token=YOUR_TOKEN or Authorization header',
        });
    }

    try {
        // You can import and use your existing JWT verification here
        // For now, just checking if token exists
        // import jwt from 'jsonwebtoken';
        // const decoded = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            error: 'Invalid token',
            message: 'The provided token is invalid or expired',
        });
    }
};
