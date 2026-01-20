export const GAME_TYPES = ["gomoku5", "gomoku4", "gomoku3", "snake", "memory", "match3", "drawing"];

async function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getLeaderboard(game, limit = 10, includeSelf = false, page = 1) {
  try {
    const headers = await authHeaders();
    const res = await fetch(`/api/scores/leaderboard/${game}?limit=${limit}&page=${page}${includeSelf ? "&include_self=1" : ""}`, { headers });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${text}`);
    }
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("getLeaderboard error", err);
    throw err;
  }
}

export async function getFriendsScores(game, limit = 20, includeSelf = false, page = 1) {
  try {
    const headers = await authHeaders();
    const res = await fetch(`/api/scores/friends?game_type=${encodeURIComponent(game)}&limit=${limit}&page=${page}${includeSelf ? "&include_self=1" : ""}`, { headers });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${text}`);
    }
    return await res.json();
  } catch (err) {
    console.error("getFriendsScores error", err);
    throw err;
  }
}

export async function getUserScores(userId, gameType) {
  try {
    const headers = await authHeaders();
    const res = await fetch(`/api/scores/user/${userId}?gameType=${encodeURIComponent(gameType)}`, { headers });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${text}`);
    }
    const data = await res.json();
    return data.result || data;
  } catch (err) {
    console.error("getUserScores error", err);
    throw err;
  }
}

export async function getCurrentUser() {
  try {
    const headers = await authHeaders();
    const res = await fetch(`/api/auth/me`, { headers });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error("getCurrentUser error", err);
    return null;
  }

}

export default { getLeaderboard, getFriendsScores, getUserScores, getCurrentUser };
