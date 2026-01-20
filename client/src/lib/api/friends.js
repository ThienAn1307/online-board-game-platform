async function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getFriends(page = 1, limit = 5) {
  const headers = await authHeaders();
  const res = await fetch(`/api/friends?page=${page}&limit=${limit}`, { headers });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`getFriends failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function removeFriend(friendshipId) {
  const headers = await authHeaders();
  const res = await fetch(`/api/friends/${encodeURIComponent(friendshipId)}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`removeFriend failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function sendFriendRequest(friendId) {
  const headers = await authHeaders();
  headers["Content-Type"] = "application/json";
  const res = await fetch(`/api/friends/request`, {
    method: "POST",
    headers,
    body: JSON.stringify({ friend_id: friendId }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`sendFriendRequest failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function getPendingRequests(page = 1, limit = 20) {
  const headers = await authHeaders();
  const res = await fetch(`/api/friends/requests?page=${page}&limit=${limit}`, { headers });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`getPendingRequests failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function getUserFriends(userId, page = 1, limit = 5) {
  const headers = await authHeaders();
  const res = await fetch(`/api/friends/user/${encodeURIComponent(userId)}?page=${page}&limit=${limit}`, { headers });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`getUserFriends failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function acceptFriendRequest(requestId) {
  const headers = await authHeaders();
  headers["Content-Type"] = "application/json";
  const res = await fetch(`/api/friends/${encodeURIComponent(requestId)}/accept`, {
    method: "PUT",
    headers,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`acceptFriendRequest failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function rejectFriendRequest(requestId) {
  // Reject is the same as remove friendship (DELETE endpoint handles both)
  return removeFriend(requestId);
}
