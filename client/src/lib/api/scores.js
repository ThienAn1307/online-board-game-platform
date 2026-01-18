export async function submitScore(gameType, score, extras = {}) {
  try {
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const body = JSON.stringify({
      game_type: gameType,
      score,
      ...extras,
    });

    const res = await fetch(`/api/scores`, { method: "POST", headers, body });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Submit failed: ${res.status} ${res.statusText} ${text}`);
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("submitScore error", err);
    throw err;
  }
}

export default { submitScore };
