import { useEffect, useRef, useState } from "react";
import * as messagesApi from "@/lib/api/messages";
import { getUserById } from "@/lib/api/users";
import { useMessage } from "@/context/MessageContext";

export default function useMessages() {
  const [threads, setThreads] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [conversationPage, setConversationPage] = useState(1);
  const [conversationHasMore, setConversationHasMore] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [conversationLimit, setConversationLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);
  const { refreshUnreadCount, socketRef } = useMessage();
  const [typingUsers, setTypingUsers] = useState({});
  const typingTimeoutRef = useRef(null);
  const lastTypingToRef = useRef(null);

  const selectedUserId = selectedUser && (selectedUser.id || selectedUser);
  const normalizeId = (v) => {
    if (v == null) return null;
    if (typeof v === "object") return v.id || v.user_id || v.userId || v._id || null;
    return v;
  };

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const normalizeMessage = (m) => {
    if (!m || typeof m !== "object") return m;
    const copy = { ...m };
    let senderObj = copy.sender || copy.from || null;
    try {
      if (!senderObj) {
        const sid = copy.from_user_id || copy.sender_id || copy.from || copy.sender || null;
        const id = sid && (typeof sid === "object" ? (sid.id || sid.user_id || sid._id) : sid);
        if (id) {
          const myId = currentUser?.id || currentUser?.user_id;
          if (String(id) === String(myId)) {
            senderObj = {
              id: myId,
              display_name: currentUser?.display_name || currentUser?.username || currentUser?.name,
              avatar: currentUser?.avatar_url || currentUser?.avatar || currentUser?.profile_picture || null,
            };
          } else if (selectedUser && String(id) === String(selectedUserId)) {
            senderObj = {
              id: selectedUserId,
              display_name: selectedUser?.display_name || selectedUser?.username || null,
              avatar: selectedUser?.avatar_url || selectedUser?.avatar || null,
            };
          }
        }
      }
    } catch (e) { }
    if (senderObj) {
      copy.sender = copy.sender || senderObj;
      copy.from = copy.from || senderObj;
    }
    return copy;
  };

  useEffect(() => {
    fetchThreads();
  }, []);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  useEffect(() => {
    if (!selectedUser) return;
    if (typingUsers?.[String(selectedUserId)] && bottomRef.current) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }, [typingUsers, selectedUser]);

  useEffect(() => {
    let mounted = true;
    // Attach socket listeners and keep UI in sync with server events.
    // - "notification:new": generic notifications; we only care about message notifications here.
    //   When a new message arrives we refresh thread list and append to the open conversation
    //   if it belongs to the currently selected user.
    // - "message:read": when read receipts arrive, refresh threads to update unread counts.
    // - "user:typing": updates transient typing indicator state for other users.
    const attach = (sock) => {
      // New message notification (may be broadcasted from server)
      sock.on("notification:new", (data) => {
        // ignore events after unmount
        if (!mounted) return;
        if (data?.type === "message") {
          const msg = data.message || data;
          // Refresh the thread list to keep previews/unread counts accurate
          fetchThreads();
          // Normalize the incoming message for consistent rendering
          const normMsg = normalizeMessage(msg);
          const myId = currentUser?.id || currentUser?.user_id;
          const sender = msg.from_user_id || (msg.sender && (msg.sender.id || msg.sender)) || msg.sender_id;
          const receiver = msg.to_user_id || (msg.receiver && (msg.receiver.id || msg.receiver)) || msg.to;
          const other = String(sender) === String(myId) ? receiver : sender;
          const selId = selectedUser && (selectedUser.id || selectedUser);
          // If the message belongs to the currently open conversation, append it
          if (String(other) === String(selId)) {
            setConversation((s) => [...s, normMsg]);
          }
        }
      });

      // Read receipts: used to update unread counters in threads
      sock.on("message:read", () => {
        if (!mounted) return;
        fetchThreads();
      });

      // Typing indicator: server forwards typing state from other users
      // We store { [userId]: boolean } so the UI can show who is typing
      sock.on("user:typing", (data) => {
        if (!mounted) return;
        const from = data?.from;
        const isTyping = Boolean(data?.typing);
        if (!from) return;
        setTypingUsers((s) => ({ ...s, [String(from)]: isTyping }));
      });
    };

    // If the context provides a socketRef, it may not be connected instantly.
    // Poll briefly until `socketRef.current` is available, then attach listeners.
    if (socketRef && socketRef.current) {
      attach(socketRef.current);
    } else if (socketRef) {
      const iv = setInterval(() => {
        if (socketRef.current) {
          attach(socketRef.current);
          clearInterval(iv);
        }
      }, 300);
      return () => clearInterval(iv);
    }

    return () => {
      mounted = false;
    };
  }, [selectedUser]);

  async function fetchThreads() {
    setLoading(true);
    try {
      const inbox = await messagesApi.getInbox({ page: 1, limit: 200 });
      const msgs = Array.isArray(inbox.messages) ? inbox.messages : [];
      const map = new Map();
      const myId = currentUser?.id || currentUser?.user_id;

      const normalizeId = (v) => {
        if (v == null) return null;
        if (typeof v === "object") return v.id || v.user_id || v.userId || v._id || null;
        return v;
      };

      const getName = (m) => m.from_user_name || m.sender_name || m.display_name || (m.sender && m.sender.display_name) || (m.from && m.from.display_name) || null;

      msgs.forEach((m) => {
        const sender = normalizeId(m.from_user_id || m.sender || m.sender_id || (m.sender && m.sender.id));
        const receiver = normalizeId(m.to_user_id || m.receiver_id || m.to || (m.receiver && m.receiver.id));
        const other = String(sender) === String(myId) ? receiver : sender;
        if (!other) return;
        const existing = map.get(String(other)) || { otherId: other, last: null, preview: "", unread: 0, name: null, avatar: null };
        const created = new Date(m.created_at || m.createdAt || m.timestamp || Date.now());
        if (!existing.last || created > existing.last) {
          existing.last = created;
          existing.preview = m.content || m.message || "";
        }

        let otherName = null;
        try {
          const sObj = m.sender || m.from;
          const rObj = m.receiver || m.to;
          if (sObj && rObj) {
            const sid = sObj.id || sObj.user_id || sObj._id;
            const rid = rObj.id || rObj.user_id || rObj._id;
            if (String(sid) === String(other)) {
              otherName = sObj.display_name || sObj.username || sObj.name || sObj.full_name || null;
              existing.avatar = existing.avatar || (sObj.avatar_url || sObj.avatar || sObj.profile_picture || null);
            } else if (String(rid) === String(other)) {
              otherName = rObj.display_name || rObj.username || rObj.name || rObj.full_name || null;
              existing.avatar = existing.avatar || (rObj.avatar_url || rObj.avatar || rObj.profile_picture || null);
            }
          }
        } catch (e) { }

        if (!otherName) {
          otherName = (String(sender) === String(myId)) ? (m.to_user_name || m.receiver_name || m.to_name || null) : (m.from_user_name || m.sender_name || m.from_name || null);
        }

        existing.name = existing.name || otherName || getName(m) || `User ${other}`;

        if (!existing.avatar) {
          const tryAvatar = () => {
            try {
              const s = m.sender || m.from;
              const r = m.receiver || m.to;
              if (s && r) {
                const sid = s.id || s.user_id || s._id;
                const rid = r.id || r.user_id || r._id;
                if (String(sid) === String(other)) return s.avatar_url || s.avatar || s.profile_picture || null;
                if (String(rid) === String(other)) return r.avatar_url || r.avatar || r.profile_picture || null;
              }
            } catch (e) { }
            return m.from_user_avatar_url || m.avatar || m.avatar_url || null;
          };
          existing.avatar = tryAvatar() || (other ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${other}` : null);
        }

        const isMy = String(sender) === String(myId);
        const isRead = m.is_read || m.read_by?.includes(myId) || false;
        if (!isMy && !isRead) existing.unread = (existing.unread || 0) + 1;
        map.set(String(other), existing);
      });

      const list = Array.from(map.values())
        .map((t) => ({
          ...t,
          user: { id: t.otherId, display_name: t.name, avatar_url: t.avatar, email: t.email || null },
        }))
        .sort((a, b) => b.last - a.last);
      setThreads(list);
    } catch (err) {
      console.error("fetchThreads", err);
    } finally {
      setLoading(false);
    }
  }

  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchDebounceRef = useRef(null);

  async function searchUsers(term) {
    if (!term || term.trim() === "") return setSearchResults([]);
    setSearchLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers = Object.assign({}, token ? { Authorization: `Bearer ${token}` } : {});

      let serverResults = [];
      try {
        const res = await fetch(`/api/users/search?search=${encodeURIComponent(term)}&limit=20`, { headers });
        if (res.ok) {
          const data = await res.json();
          serverResults = Array.isArray(data.users) ? data.users : [];
        }
      } catch (e) {
        console.warn("server user search failed", e);
      }

      setSearchResults(serverResults);
    } catch (err) {
      console.error("searchUsers", err);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }

  async function openConversation(otherId) {
    const id = normalizeId(otherId);
    setConversation([]);
    setConversationPage(1);
    try {
      const limit = conversationLimit;
      setConversationLoading(true);
      const conv = await messagesApi.getConversation(id, { page: 1, limit });
      const msgs = Array.isArray(conv) ? conv : (Array.isArray(conv?.messages) ? conv.messages : []);
      const ascending = msgs.slice().reverse();
      // derive a proper user object for the selected conversation
      let userObj = null;
      const found = threads.find((t) => String(t.otherId) === String(id));
      if (found && found.user) {
        userObj = found.user;
      } else {
        try {
          const myId = currentUser?.id || currentUser?.user_id;
          for (const m of msgs) {
            const s = m.sender || m.from || null;
            const r = m.receiver || m.to || null;
            if (s) {
              const sid = s.id || s.user_id || s._id || null;
              if (sid && String(sid) !== String(myId)) {
                userObj = {
                  id: sid,
                  display_name: s.display_name || s.username || s.name || null,
                  avatar: s.avatar_url || s.avatar || s.profile_picture || null,
                  email: s.email || null,
                };
                break;
              }
            }
            if (r) {
              const rid = r.id || r.user_id || r._id || null;
              if (rid && String(rid) !== String(myId)) {
                userObj = {
                  id: rid,
                  display_name: r.display_name || r.username || r.name || null,
                  avatar: r.avatar_url || r.avatar || r.profile_picture || null,
                  email: r.email || null,
                };
                break;
              }
            }
          }
        } catch (e) { }
      }

      // set selected user: prefer object input, then derived userObj, otherwise fallback to id
      if (otherId && typeof otherId === "object") {
        const u = otherId;
        setSelectedUser({ id: u.id || u.user_id || u._id, display_name: u.display_name || u.username || u.name, avatar: u.avatar_url || u.avatar || null, email: u.email || null });
      } else if (userObj) {
        setSelectedUser(userObj);
      } else {
        // try fetching user profile from server when we have no thread/messages
        try {
          const res = await getUserById(id);
          const u = res?.user || res || null;
          if (u) {
            setSelectedUser({ id: u.id || u.user_id || u._id, display_name: u.display_name || u.username || u.name, avatar: u.avatar_url || u.avatar || u.profile_picture || null, email: u.email || null });
          } else {
            setSelectedUser(id);
          }
        } catch (e) {
          setSelectedUser(id);
        }
      }

      setConversation(ascending);
      // try to use pagination info if available, otherwise fall back to length check
      const pag = conv && conv.pagination;
      setConversationHasMore(pag ? (pag.page && pag.limit && msgs.length === pag.limit) : (msgs.length === limit));
      msgs.forEach((m) => {
        const myId = currentUser?.id || currentUser?.user_id;
        const sender = m.from_user_id || m.sender || m.sender_id;
        if (String(sender) !== String(myId) && !m.is_read) {
          try {
            messagesApi.markAsRead(m.id || m.message_id || m._id);
          } catch (e) { }
        }
      });
      if (socketRef && socketRef.current) {
        // If we were previously typing to another user, notify server that
        // we stopped typing for that previous recipient. This avoids leaving
        // a stale typing indicator shown to the other side.
        const prev = lastTypingToRef.current;
        if (prev && prev !== id) {
          try {
            socketRef.current.emit("typing", { to: prev, typing: false });
          } catch (e) { }
        }
      }
      lastTypingToRef.current = id;
      refreshUnreadCount?.();
      fetchThreads();
    } catch (err) {
      console.error("openConversation", err);
    } finally {
      setConversationLoading(false);
    }
  }

  async function loadMoreConversation(otherId = null) {
    // load older messages (next page) and prepend to existing conversation
    const id = normalizeId(otherId ?? selectedUserId);
    if (!id) return;
    const next = conversationPage + 1;
    const limit = conversationLimit;
    try {
      setConversationLoading(true);
      const conv = await messagesApi.getConversation(id, { page: next, limit });
      const msgs = Array.isArray(conv) ? conv : (Array.isArray(conv?.messages) ? conv.messages : []);
      if (!msgs || msgs.length === 0) {
        setConversationHasMore(false);
        return;
      }
      const ascending = msgs.slice().reverse();
      setConversation((s) => [...ascending, ...s]);
      setConversationPage(next);
      const pag = conv && conv.pagination;
      setConversationHasMore(pag ? (pag.page && pag.limit && msgs.length === pag.limit) : (msgs.length === limit));
    } catch (e) {
      console.error("loadMoreConversation", e);
    } finally {
      setConversationLoading(false);
    }
  }

  async function handleSend(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!text.trim() || !selectedUser) return;
    try {
      const id = selectedUserId;
      const sent = await messagesApi.sendMessage(id, text.trim());
      const newMsg = sent.data || sent.message || sent;
      const norm = normalizeMessage(newMsg);
      setConversation((s) => [...s, norm]);
      setText("");
      try {
        if (socketRef && socketRef.current) socketRef.current.emit("typing", { to: id, typing: false });
      } catch (e) { }
      refreshUnreadCount?.();
      fetchThreads();
    } catch (err) {
      console.error("sendMessage", err);
    }
  }

  function handleTyping() {
    const id = selectedUserId;
    if (!id) return;
    // Notify server that we started typing to `id` and schedule a debounced
    // "stop typing" emit. The server will broadcast this to the other user
    // so their UI shows a typing indicator.
    try {
      if (socketRef && socketRef.current) socketRef.current.emit("typing", { to: id, typing: true });
    } catch (e) { }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      // After a short idle period, send "typing: false" to indicate we've stopped.
      try {
        if (socketRef && socketRef.current) socketRef.current.emit("typing", { to: id, typing: false });
      } catch (e) { }
    }, 1200);
  }

  return {
    threads,
    selectedUser,
    setSelectedUser,
    conversation,
    loading,
    text,
    setText,
    bottomRef,
    typingUsers,
    searchTerm,
    setSearchTerm,
    searchResults,
    searchLoading,
    openConversation,
    searchUsers,
    handleSend,
    handleTyping,
    fetchThreads,
    loadMoreConversation,
    conversationPage,
    conversationHasMore,
    conversationLoading,
    currentUser,
  };
}
