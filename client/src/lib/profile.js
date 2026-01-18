import { getCurrentUser, getUserScores, GAME_TYPES } from "./api/leaderboards";

export async function fetchProfileOverview() {
  const user = await getCurrentUser();
  if (!user) return null;

  // fetch scores per game and compute overview metrics
  const results = await Promise.all(
    GAME_TYPES.map(async (g) => {
      try {
        const res = await getUserScores(user.id, g);
        return { game: g, data: res };
      } catch (err) {
        return { game: g, data: null };
      }
    })
  );

  const gamesMap = {};
  for (const r of results) gamesMap[r.game] = r.data;
  // Total plays of all games
  const totalGamesPlayed = Object.values(gamesMap).reduce((acc, gd) => acc + ((gd?.scores && gd.scores.length) || 0), 0);
  // Total score of all games
  const totalScore = Object.values(gamesMap).reduce((acc, gd) => {
    if (!gd?.scores) return acc;
    return acc + gd.scores.reduce((s, it) => s + (it.score || 0), 0);
  }, 0);
  // Highest global rank across games
  const ranks = Object.values(gamesMap).map((gd) => gd?.global_rank).filter((r) => r !== undefined && r !== null);
  const highestRank = ranks.length ? Math.min(...ranks) : null;

  // Determine favorite game: by total play time, then high score, then plays
  let favorite = null;
  for (const g of GAME_TYPES) {
    const gd = gamesMap[g];
    const plays = (gd?.scores && gd.scores.length) || 0;
    const high = (gd?.scores && gd.scores.length) ? Math.max(...gd.scores.map((s) => s.score || 0)) : 0;
    const totalTime = (gd?.scores && gd.scores.length) ? gd.scores.reduce((t, s) => t + (s.time_elapsed || 0), 0) : 0;
    if (!favorite) favorite = { game: g, plays, high, totalTime };
    else {
      if (totalTime > (favorite.totalTime || 0)) favorite = { game: g, plays, high, totalTime };
      else if (totalTime === (favorite.totalTime || 0)) {
        if (high > (favorite.high || 0)) favorite = { game: g, plays, high, totalTime };
        else if (high === (favorite.high || 0) && plays > (favorite.plays || 0)) favorite = { game: g, plays, high, totalTime };
      }
    }
  }

  // fetch achievements and friends counts
  let achievementsCount = null;
  let friendsCount = null;
  try {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const [achRes, friendsRes] = await Promise.all([
      fetch(`/api/achievements/user/${encodeURIComponent(user.id)}`, { headers }),
      fetch(`/api/friends`, { headers }),
    ]);

    if (achRes.ok) {
      const achData = await achRes.json().catch(() => null);
      achievementsCount = (achData && (achData.total ?? (achData.achievements && achData.achievements.length))) || 0;
    }

    if (friendsRes.ok) {
      const fData = await friendsRes.json().catch(() => null);
      friendsCount = (fData && (fData.friends && fData.friends.length)) || 0;
    }
  } catch (err) {
    achievementsCount = null;
    friendsCount = null;
  }

  return {
    user,
    games: gamesMap,
    totalGamesPlayed,
    totalScore,
    highestRank,
    favoriteGame: favorite?.game || null,
    aggregatedStats: {
      achievements: achievementsCount,
      friends: friendsCount,
    },
  };
}
