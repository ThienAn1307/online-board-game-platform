import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import swaggerUi from "swagger-ui-express";
import routes from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { authenticate } from "./middleware/auth.js";
// Import swagger config
import swaggerSpec from './config/swagger.js';
// Import swagger authentication middleware
import { basicAuth } from './middleware/basicAuth.js';

const app = express();

// Built React client (client/dist). When present, this server also serves the
// frontend, so the app can be deployed as a single service on one origin.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, "../../client/dist");
const serveClient = fs.existsSync(clientDist);

// Middleware
// CORS configuration 
app.use(cors({
  origin: '*', // Allow all origins in development
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Authorization'],
  credentials: true,
}));
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// HTTP to HTTPS redirect middleware (optional, based on FORCE_HTTPS env var)
app.use((req, res, next) => {
  // Skip redirect if FORCE_HTTPS is not enabled
  if (process.env.FORCE_HTTPS !== 'true') {
    return next();
  }

  // Check if request is already secure
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    return next();
  }

  // Redirect to HTTPS
  const httpsPort = process.env.HTTPS_PORT || 3443;
  const host = req.hostname;
  const redirectUrl = `https://${host}:${httpsPort}${req.url}`;

  res.redirect(301, redirectUrl);
});

// Security headers for HTTPS
app.use((req, res, next) => {
  // HSTS - Force HTTPS for 1 year (only when using HTTPS)
  if (req.secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // XSS Protection
  res.setHeader('X-Content-Type-Options', 'nosniff');

  next();
});

// Swagger UI configuration
const swaggerOptions = {
  swaggerOptions: {
    persistAuthorization: true, // Keep authorization after page refresh
    displayRequestDuration: true,
    docExpansion: 'none', // Collapse all endpoints by default
    filter: true, // Enable search/filter
    showCommonExtensions: true,
    syntaxHighlight: {
      activate: true,
    },
  },
  customCss: '.swagger-ui .topbar { display: none }', // Hide top bar
  customSiteTitle: 'Board Game Platform API Docs',
};

// Swagger documentation route (before other routes)
// Protected with Basic Authentication
app.use('/api-docs', basicAuth, swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

// Root route (API info) - only when the client build is not being served
if (!serveClient) app.get("/", (req, res) => {
  res.json({
    message: "Board Game Platform API",
    version: "1.0.0",
    documentation: "/api-docs",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      friends: "/api/friends",
      messages: "/api/messages",
      scores: "/api/scores",
      games: "/api/games",
      achievements: "/api/achievements",
      admin: "/api/admin",
    },
  });
});

// Mount API routes
app.use("/api", routes);

// Serve the React client and fall back to index.html for client-side routes.
// API, docs and Socket.IO paths are excluded so their 404s stay JSON.
if (serveClient) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api(\/|$)|api-docs(\/|$)|socket\.io(\/|$)).*/, (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
