import { Server } from "socket.io";
import { verifyToken } from "./jwt.js";

let io = null;

export function initSocket(serverOrServers, options = {}) {
  const serverIsArray = Array.isArray(serverOrServers);
  const defaultOptions = {
    cors: { origin: true, credentials: true },
    ...options,
  };

  if (serverIsArray) {
    io = new Server(defaultOptions);
    serverOrServers.forEach((s) => io.attach(s));
  } else {
    io = new Server(serverOrServers, defaultOptions);
  }

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error("Auth token required"));
      const payload = verifyToken(token);
      socket.user = payload;
      return next();
    } catch (err) {
      return next(new Error("Invalid token"));
    }
  });

  // Handle socket connections
  io.on("connection", (socket) => {
    const userId = socket.user?.id || socket.user?.user_id;
    if (userId) {
      socket.join(`user:${userId}`);
    }

    // Relay typing events to the recipient
    socket.on("typing", (data) => {
      try {
        const to = data?.to;
        const typing = Boolean(data?.typing);
        if (!to) return;
        io.to(`user:${to}`).emit("user:typing", {
          from: socket.user?.id || socket.user?.user_id,
          typing,
        });
      } catch (err) {
        // ignore
      }
    });

    // Handle socket disconnection
    socket.on("disconnect", () => {});
  });

  return io;
}

export function getIO() {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
}
