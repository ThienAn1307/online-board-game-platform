import { BaseRepository } from "./BaseRepository.js";

class GameState extends BaseRepository {
    constructor() {
        super("game_states");
    }

    /**
     * Save game state for a user and game type
     */
    async saveGameState(userId, gameType, stateData) {
        // Check if save already exists
        const existing = await this.findOne({
            user_id: userId,
            game_type: gameType,
        });

        if (existing) {
            // Update existing save
            return await this.update(existing.id, {
                state_data: stateData.state_data,
                board_size: stateData.board_size || "10x10",
                is_completed: stateData.is_completed || false,
            });
        } else {
            // Create new save
            return await this.create({
                user_id: userId,
                game_type: gameType,
                state_data: stateData.state_data,
                board_size: stateData.board_size || "10x10",
                is_completed: stateData.is_completed || false,
            });
        }
    }

    /**
     * Load game state for a user and game type
     */
    async loadGameState(userId, gameType) {
        return await this.findOne({
            user_id: userId,
            game_type: gameType,
        });
    }

    /**
     * Get all saved games for a user
     */
    async getUserGameStates(userId) {
        return await this.findAll({
            where: { user_id: userId },
            orderBy: [{ column: "updated_at", order: "desc" }],
        });
    }

    /**
     * Delete game state
     */
    async deleteGameState(userId, gameType) {
        return await this.db(this.tableName)
            .where({ user_id: userId, game_type: gameType })
            .del();
    }

    /**
     * Get all game states (admin)
     */
    async getAllGameStates(options = {}) {
        const limit = options.limit || 50;
        const offset = options.offset || 0;

        const states = await this.db(this.tableName)
            .orderBy("updated_at", "desc")
            .limit(limit)
            .offset(offset);

        // Get user details
        const statesWithUsers = await Promise.all(
            states.map(async (state) => {
                const user = await this.db("users")
                    .where({ id: state.user_id })
                    .select("id", "username", "display_name")
                    .first();

                return {
                    ...state,
                    user,
                };
            })
        );

        return statesWithUsers;
    }
}

export default new GameState();
