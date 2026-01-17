export const GAME_TYPES = ["drawing", "gomoku", "match3", "memory", "snake"];

export async function getLeaderboard(game, limit = 10) {
  try {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await fetch(`/api/scores/leaderboard/${game}?limit=${limit}`, { headers });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${text}`);
    }
    const data = await res.json();
    return data.leaderboard || [];
  } catch (err) {
    console.error("getLeaderboard error", err);
    throw err;
  }
}

export default { getLeaderboard };
