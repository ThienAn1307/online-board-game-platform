export async function fetchUserScore(gameType) {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return 0;
    }

    const payload = JSON.parse(atob(token.split(".")[1]));
    const userId = payload.id || payload.userId || payload.user_id;

    if (!userId) {
      console.warn("Could not extract user ID from token");
      return 0;
    }

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    const res = await fetch(
      `/api/scores/user/${userId}?gameType=${gameType}&limit=1`,
      { method: "GET", headers },
    );

    if (!res.ok) {
      if (res.status === 404) {
        return 0;
      }
      throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const scores = data.result?.scores || [];

    if (scores.length === 0) {
      return 0;
    }

    return scores[0].score || 0;
  } catch (err) {
    console.error("fetchUserScore error", err);
    return 0;
  }
}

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

export default { submitScore, fetchUserScore };
