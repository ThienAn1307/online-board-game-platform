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

  return {
    user,
    games: gamesMap,
    totalGamesPlayed,
    totalScore,
    highestRank,
    favoriteGame: null,
    aggregatedStats: null,
  };
}
