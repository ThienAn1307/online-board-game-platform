import swaggerJSDoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'Board Game Platform API',
            version: '1.0.0',
            description: 'Comprehensive REST API for Board Game Platform with authentication, games, scores, achievements, and social features',
            contact: {
                name: 'API Support',
                email: 'support@boardgameplatform.com',
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Development server (HTTP)',
            },
            {
                url: 'https://localhost:3443/api',
                description: 'Development server (HTTPS)',
            },
            {
                url: 'https://api.boardgameplatform.com/api',
                description: 'Production server',
            },
        ],
        // Components: Security Schemes
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'JWT authentication token. Get your token by logging in or registering.',
                },
            },
        },
        // Tags for organizing endpoints
        tags: [
            {
                name: 'Authentication',
                description: 'User authentication and authorization endpoints',
            },
            {
                name: 'Users',
                description: 'User management and profile operations',
            },
            {
                name: 'Games',
                description: 'Game state management and game types',
            },
            {
                name: 'Scores',
                description: 'Score submission and leaderboards',
            },
            {
                name: 'Achievements',
                description: 'Achievement tracking and rewards',
            },
            {
                name: 'Friends',
                description: 'Friend management and social features',
            },
            {
                name: 'Messages',
                description: 'Messaging and chat functionality',
            },
            {
                name: 'Game Reviews',
                description: 'Games reviews and rating - Submit ratings, write reviews, and read player feedback',
            },
            {
                name: 'Review Replies',
                description: 'Review comments and reply management',
            },
            {
                name: 'Admin',
                description: 'Administrative operations - User management, reviews moderation, and system settings (admin only)',
            },
        ],
    },

    // API files to scan for OpenAPI documentation
    apis: [
        './src/routes/**/*.js',      // Route files with @openapi comments
        './src/controllers/**/*.js', // Controller files
        './src/models/**/*.js',      // Model schema definitions
        './src/config/schemas.js',   // OpenAPI schema definitions
    ],
};

export default swaggerJSDoc(options);
