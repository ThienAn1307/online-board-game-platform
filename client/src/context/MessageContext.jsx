import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import * as messagesApi from "../lib/api/messages";

// Dev: Vite runs on its own port, so connect to the local API server.
// Production: the API serves this client, so connect to the same origin.
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.DEV ? "http://localhost:3000" : window.location.origin);
const MessageContext = createContext();

export function MessageProvider({ children }) {
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const isLoggedIn = Boolean(localStorage.getItem("token"));
  const socketRef = useRef(null);

  const fetchUnreadCount = async () => {
    if (!isLoggedIn || !user) return;
    try {
      const inbox = await messagesApi.getInbox({ page: 1, limit: 50 });
      const currentUserId = user.id || user.user_id;
      let count = 0;
      if (Array.isArray(inbox.messages)) {
        inbox.messages.forEach((m) => {
          const isMy = String(m.from_user_id || m.sender) === String(currentUserId);
          const isRead = m.is_read || m.read_by?.includes(currentUserId) || false;
          if (!isMy && !isRead) count++;
        });
      }
      setUnreadMessageCount(count);
    } catch (err) {
      console.error("fetchUnreadCount", err);
    }
  };

  useEffect(() => {
    if (isLoggedIn && user) {
      fetchUnreadCount();

      const token = localStorage.getItem("token");
      if (token) {
        socketRef.current = io(SOCKET_URL, { auth: { token } });

        socketRef.current.on("connect", () => {
          // connected
        });

        socketRef.current.on("notification:new", (data) => {
          if (data?.type === "message") fetchUnreadCount();
        });

        socketRef.current.on("message:read", (data) => {
          fetchUnreadCount();
        });
      }

      const onStorage = () => {
        try {
          setUser(JSON.parse(localStorage.getItem("user") || "null"));
        } catch {
          setUser(null);
        }
      };

      window.addEventListener("storage", onStorage);

      return () => {
        window.removeEventListener("storage", onStorage);
        if (socketRef.current) socketRef.current.disconnect();
      };
    } else {
      setUnreadMessageCount(0);
    }
  }, [isLoggedIn, user]);

  return (
    <MessageContext.Provider
      value={{ unreadMessageCount, refreshUnreadCount: fetchUnreadCount, socketRef, socket: socketRef.current }}
    >
      {children}
    </MessageContext.Provider>
  );
}

export function useMessage() {
  const ctx = useContext(MessageContext);
  if (!ctx) throw new Error("useMessage must be used within MessageProvider");
  return ctx;
}

export default MessageContext;
