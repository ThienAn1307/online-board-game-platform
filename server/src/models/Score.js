import { BaseRepository } from "./BaseRepository.js";

class Score extends BaseRepository {
  constructor() {
    super("scores");
  }

  async submitScore(userId, gameType, scoreData) {
    const payload = {
      user_id: userId,
      game_type: gameType,
      score: scoreData.score,
      time_elapsed: scoreData.time_elapsed || 0,
      moves_count: scoreData.moves_count || 0,
    };

    try {
      const hasDifficulty = await this.db.schema.hasColumn(
        this.tableName,
        "difficulty",
      );
      if (hasDifficulty) {
        payload.difficulty = scoreData.difficulty || "medium";
      }
    } catch (e) {
      console.warn(
        "Could not inspect scores table schema, proceeding without optional fields",
        e,
      );
    }

    // Gomoku games use incremental scoring (score = total games won)
    // Server automatically increments the score for each win
    const isGomoku = /^gomoku[345]$/.test(gameType);

    if (isGomoku) {
      const existing = await this.db(this.tableName)
        .where({ user_id: userId, game_type: gameType })
        .first();

      if (existing) {
        const newScore = existing.score + scoreData.score;
        await this.db(this.tableName).where({ id: existing.id }).update({
          score: newScore,
          time_elapsed: payload.time_elapsed,
          moves_count: payload.moves_count,
          updated_at: this.db.fn.now(),
        });

        return await this.findById(existing.id);
      }
    }

    try {
      return await this.create(payload);
    } catch (err) {
      const pgErrorCode = err && err.code;
      const msg = (err && err.message) || "";
      if (
        pgErrorCode === "42703" ||
        /column \".*\" of relation \"scores\" does not exist/i.test(msg)
      ) {
        const retryPayload = { ...payload };
        delete retryPayload.difficulty;

        try {
          return await this.create(retryPayload);
        } catch (retryErr) {
          console.error(
            "Retry insert without optional fields failed",
            retryErr,
          );
          throw retryErr;
        }
      }

      throw err;
    }
  }

  /**
   * Get leaderboard for a game type
   */
  async getLeaderboard(gameType, options = {}) {
    const limit = options.limit || 10;
    const page =
      options.page && options.page > 0 ? parseInt(options.page, 10) : 1;
    const offset = (page - 1) * limit;

    // Aggregate best score per user for the game
    const totalRows = await this.db(this.tableName)
      .where({ game_type: gameType })
      .countDistinct("user_id as count");
    const total = parseInt(totalRows[0]?.count || 0, 10);

    const bestPerUser = await this.db(this.tableName)
      .select("user_id")
      .max("score as best_score")
      .where({ game_type: gameType })
      .groupBy("user_id")
      .orderBy("best_score", "desc")
      .limit(limit)
      .offset(offset);

    const items = await Promise.all(
      bestPerUser.map(async (row, idx) => {
        const user = await this.db("users")
          .where({ id: row.user_id })
          .select("id", "username", "display_name", "avatar_url")
          .first();

        return {
          user_id: row.user_id,
          score: parseInt(row.best_score, 10),
          user,
          rank: offset + idx + 1,
        };
      }),
    );

    return { items, total, page, limit };
  }

  /**
   * Get user's scores for a game type
   */
  async getUserScores(userId, gameType = null, options = {}) {
    const { limit, offset } = options;

    let query = this.db(this.tableName).where({ user_id: userId });

    if (gameType) {
      query = query.where({ game_type: gameType });
    }

    query = query.orderBy("created_at", "desc");

    if (limit) {
      query = query.limit(limit);
    }
    if (offset) {
      query = query.offset(offset);
    }

    return await query;
  }

  /**
   * Get count of user's scores
   */
  async getUserScoresCount(userId, gameType = null) {
    let query = this.db(this.tableName).where({ user_id: userId });

    if (gameType) {
      query = query.where({ game_type: gameType });
    }

    const result = await query.count("* as count").first();
    return parseInt(result.count);
  }

  /**
   * Get user's best score for a game type
   */
  async getUserBestScore(userId, gameType) {
    return await this.db(this.tableName)
      .where({ user_id: userId, game_type: gameType })
      .orderBy("score", "desc")
      .first();
  }

  /**
   * Get global rank for a user for a specific game type.
   */
  async getUserGlobalRank(userId, gameType) {
    const best = await this.getUserBestScore(userId, gameType);
    if (!best) return null;

    const [{ count }] = await this.db(this.tableName)
      .where("game_type", gameType)
      .andWhere("score", ">", best.score)
      .countDistinct("user_id as count");

    const betterCount = parseInt(count, 10) || 0;
    return betterCount + 1;
  }

  /**
   * Get rank of a user among their friends for a specific game type.
   * Returns null if user has no friends or no score.
   */
  async getFriendsRank(userId, gameType) {
    const best = await this.getUserBestScore(userId, gameType);
    if (!best) return null;

    const friendRows = await this.db("friendships")
      .where({ user_id: userId, status: "accepted" })
      .orWhere({ friend_id: userId, status: "accepted" })
      .select("user_id", "friend_id");

    const friendUserIds = friendRows.map((f) =>
      f.user_id === userId ? f.friend_id : f.user_id,
    );

    // Include the user in the comparison set
    const compareIds = [...new Set([...friendUserIds, userId])];

    if (compareIds.length === 0) return null;

    // Get best scores for each user in set
    const bestRows = await this.db(this.tableName)
      .select("user_id")
      .max("score as best_score")
      .where({ game_type: gameType })
      .whereIn("user_id", compareIds)
      .groupBy("user_id");

    const betterCount = bestRows.filter(
      (r) => parseInt(r.best_score, 10) > parseInt(best.score, 10),
    ).length;
    return betterCount + 1;
  }

  /**
   * Get friends' scores for leaderboard
   */
  async getFriendsScores(userId, gameType, options = {}) {
    const page =
      options.page && options.page > 0 ? parseInt(options.page, 10) : 1;
    const limit = options.limit || 10;
    const offset = (page - 1) * limit;

    // Get user's friends
    const friendIds = await this.db("friendships")
      .where({ user_id: userId, status: "accepted" })
      .orWhere({ friend_id: userId, status: "accepted" })
      .select("user_id", "friend_id");

    const friendUserIds = friendIds.map((f) =>
      f.user_id === userId ? f.friend_id : f.user_id,
    );

    // Include the current user in the comparison set
    const compareIds = [...new Set([...friendUserIds, userId])];

    if (compareIds.length === 0) {
      return { items: [], total: 0, page, limit };
    }

    // Base query: best score per user among compareIds
    const bestQuery = this.db(this.tableName)
      .select("user_id")
      .max("score as best_score")
      .where({ game_type: gameType })
      .whereIn("user_id", compareIds)
      .groupBy("user_id")
      .orderBy("best_score", "desc");

    const totalRows = await this.db(this.tableName)
      .where({ game_type: gameType })
      .whereIn("user_id", compareIds)
      .countDistinct("user_id as count");
    const total = parseInt(totalRows[0]?.count || 0, 10);

    const bestPerUser = await bestQuery.limit(limit).offset(offset);

    const items = await Promise.all(
      bestPerUser.map(async (row, idx) => {
        const user = await this.db("users")
          .where({ id: row.user_id })
          .select("id", "username", "display_name", "avatar_url")
          .first();

        return {
          user_id: row.user_id,
          score: parseInt(row.best_score, 10),
          user,
          rank: offset + idx + 1,
        };
      }),
    );

    // If current user not in the returned page, find and append their row with correct rank
    const hasUser = items.some((r) => r.user_id === userId);
    if (!hasUser) {
      const allBest = await bestQuery;
      const idx = allBest.findIndex((r) => r.user_id === userId);
      if (idx !== -1) {
        const row = allBest[idx];
        const userInfo = await this.db("users")
          .where({ id: row.user_id })
          .select("id", "username", "display_name", "avatar_url")
          .first();
        items.push({
          user_id: row.user_id,
          score: parseInt(row.best_score, 10),
          user: userInfo,
          rank: idx + 1,
        });
      }
    }

    return { items, total, page, limit };
  }
}

export default new Score();
