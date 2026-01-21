import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { initSocket } from "./utils/socket.js";
import https from "https";
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// ES module __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;
const SERVER_MODE = process.env.SERVER_MODE || 'both'; // 'http', 'https', or 'both'

// Check if SSL certificates exist
const keyPath = path.join(__dirname, "../cert/key.pem");
const certPath = path.join(__dirname, "../cert/cert.pem");

const certificatesExist = fs.existsSync(keyPath) && fs.existsSync(certPath);

// Determine which servers to start
const startHTTP = SERVER_MODE === 'http' || SERVER_MODE === 'both';
const startHTTPS = (SERVER_MODE === 'https' || SERVER_MODE === 'both') && certificatesExist;

if (startHTTPS && !certificatesExist) {
  console.log("\nSSL Certificates not found!");
  console.log("   Cannot start HTTPS server.");
  console.log("   Generate certificates: npm run cert:generate");
  console.log("   Falling back to HTTP-only mode...\n");
}

// Start servers based on mode
if (startHTTPS) {
  // SSL options
  const httpsOptions = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath),
  };

  // Create HTTPS server
  const httpsServer = https.createServer(httpsOptions, app);

  if (startHTTP) {
    // Create HTTP server as well (both mode)
    const httpServer = http.createServer(app);

    // Initialize socket.io on both HTTPS and HTTP servers so clients
    // connecting over either protocol can use realtime features.
    initSocket([httpsServer, httpServer]);

    httpServer.listen(PORT, () => {
      console.log(`HTTP Server running on http://localhost:${PORT}`);
    });
  } else {
    initSocket(httpsServer);
  }

  httpsServer.listen(HTTPS_PORT, () => {
    console.log(`HTTPS Server running on https://localhost:${HTTPS_PORT}`);
    console.log(`API Docs: https://localhost:${HTTPS_PORT}/api-docs\n`);
  });

} else if (startHTTP) {
  // HTTP-only mode
  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.listen(PORT, () => {
    console.log(`HTTP Server running on http://localhost:${PORT}`);
    console.log(`API Docs: http://localhost:${PORT}/api-docs\n`);
  });
} else {
  console.error("\nError: No server mode selected or certificates missing for HTTPS mode.");
  console.error("   Set SERVER_MODE to 'http', 'https', or 'both'\n");
  process.exit(1);
}
