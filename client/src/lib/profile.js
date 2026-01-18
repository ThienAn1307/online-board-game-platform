import { getCurrentUser } from "./api/leaderboards";

export async function fetchProfileOverview() {
  const user = await getCurrentUser();
  if (!user) return null;

  return {
    user,
    games: {},
    totalGamesPlayed: 0,
    totalScore: 0,
    highestRank: null,
    favoriteGame: null,
    aggregatedStats: null,
  };
}
