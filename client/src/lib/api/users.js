export async function updateUser(userId, payload) {
  try {
    const token = localStorage.getItem("token");
    const headers = Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: `Bearer ${token}` } : {});
    const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${txt}`);
    }
    return await res.json();
  } catch (err) {
    console.error("updateUser error", err);
    throw err;
  }
}

export default { updateUser };
