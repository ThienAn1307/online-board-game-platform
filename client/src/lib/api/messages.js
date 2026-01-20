export async function getInbox({ page = 1, limit = 20 } = {}) {
  try {
    const token = localStorage.getItem("token");
    const headers = Object.assign({}, token ? { Authorization: `Bearer ${token}` } : {});

    const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
    const res = await fetch(`/api/messages?${qs.toString()}`, { headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
    }
    return await res.json();
  } catch (err) {
    console.error("getInbox error", err);
    throw err;
  }
}

export async function getConversation(otherUserId, { page = 1, limit = 50 } = {}) {
  try {
    const token = localStorage.getItem("token");
    const headers = Object.assign({}, token ? { Authorization: `Bearer ${token}` } : {});

    const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
    const res = await fetch(`/api/messages/conversation/${encodeURIComponent(otherUserId)}?${qs.toString()}`, { headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
    }
    return await res.json();
  } catch (err) {
    console.error("getConversation error", err);
    throw err;
  }
}

export async function sendMessage(receiverId, content) {
  try {
    const token = localStorage.getItem("token");
    const headers = Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: `Bearer ${token}` } : {});

    const body = JSON.stringify({ receiver_id: receiverId, content });
    const res = await fetch(`/api/messages`, { method: "POST", headers, body });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
    }
    return await res.json();
  } catch (err) {
    console.error("sendMessage error", err);
    throw err;
  }
}

export async function markAsRead(messageId) {
  try {
    const token = localStorage.getItem("token");
    const headers = Object.assign({}, token ? { Authorization: `Bearer ${token}` } : {});

    const res = await fetch(`/api/messages/${encodeURIComponent(messageId)}/read`, { method: "PUT", headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
    }
    return await res.json();
  } catch (err) {
    console.error("markAsRead error", err);
    throw err;
  }
}

export async function deleteMessage(messageId) {
  try {
    const token = localStorage.getItem("token");
    const headers = Object.assign({}, token ? { Authorization: `Bearer ${token}` } : {});

    const res = await fetch(`/api/messages/${encodeURIComponent(messageId)}`, { method: "DELETE", headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
    }
    return await res.json();
  } catch (err) {
    console.error("deleteMessage error", err);
    throw err;
  }
}

export async function createConversation(participantId) {
  try {
    const token = localStorage.getItem("token");
    const headers = Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: `Bearer ${token}` } : {});

    const body = JSON.stringify({ participant_id: participantId });
    const res = await fetch(`/api/messages/conversation`, { method: "POST", headers, body });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
    }
    return await res.json();
  } catch (err) {
    console.error("createConversation error", err);
    throw err;
  }
}
