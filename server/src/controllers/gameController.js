import GameState from "../models/GameState.js";
import SystemSetting from "../models/SystemSetting.js";
import GameReview from "../models/GameReview.js";
import db from "../db/connection.js";

/**
 * Save game state
 */
export async function saveGame(req, res, next) {
    try {
        const userId = req.user.id;
        const { game_type, board_size, state_data, is_completed } = req.body;

        if (!game_type || !state_data) {
            return res.status(400).json({ error: "game_type and state_data are required" });
        }

        const gameState = await GameState.saveGameState(userId, game_type, {
            board_size,
            state_data,
            is_completed,
        });

        res.json({
            message: "Game saved successfully",
            game_state: gameState,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Load game state
 */
export async function loadGame(req, res, next) {
    try {
        const userId = req.user.id;
        const { gameType } = req.params;

        const gameState = await GameState.loadGameState(userId, gameType);

        if (!gameState) {
            return res.status(404).json({ error: "No saved game found" });
        }

        res.json({ game_state: gameState });
    } catch (error) {
        next(error);
    }
}

/**
 * Get user's all saved games
 */
export async function getUserGames(req, res, next) {
    try {
        const userId = req.user.id;
        const gameStates = await GameState.getUserGameStates(userId);

        res.json({ game_states: gameStates });
    } catch (error) {
        next(error);
    }
}

/**
 * Get available game types and settings
 */
export async function getGameTypes(req, res, next) {
    try {
        // Get all games from database (including disabled ones)
        const games = await db('games')
            .select(
                'id',
                'type',
                'name',
                'description',
                'category',
                'icon_url',
                'is_active'
            )
            .orderBy('id', 'asc');

        // Get default board size from settings
        const settings = await SystemSetting.getAllSettings();
        const defaultBoardSize = settings.default_board_size || { width: 10, height: 10 };

        // Get game-specific settings for each game
        const gamesWithSettings = await Promise.all(
            games.map(async (game) => {
                const key = `game_${game.type}_settings`;
                const gameSettings = await SystemSetting.getSetting(key);

                return {
                    ...game,
                    board_size: gameSettings?.board_size || defaultBoardSize,
                };
            })
        );

        res.json({
            game_types: gamesWithSettings,
            default_board_size: defaultBoardSize,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get game details by ID with rating and reviews
 */
export async function getGameById(req, res, next) {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        // Get game info
        const game = await db("games")
            .where({ id })
            .first();

        if (!game) {
            return res.status(404).json({ error: "Game not found" });
        }

        // Get rating summary
        const ratingSummary = await GameReview.getGameRatingSummary(id);

        // Get reviews with pagination
        const reviews = await GameReview.getGameReviews(id, {
            limit,
            offset,
            sortBy: req.query.sortBy || 'newest'
        });

        const totalReviews = await GameReview.getGameReviewsCount(id);

        res.json({
            game: {
                id: game.id,
                name: game.name,
                type: game.type,
                category: game.category,
                description: game.description,
                icon_url: game.icon_url,
                is_active: game.is_active,
                created_at: game.created_at,
                updated_at: game.updated_at,
            },
            rating: ratingSummary,
            reviews: {
                data: reviews,
                pagination: {
                    page,
                    limit,
                    total: totalReviews,
                    total_pages: Math.ceil(totalReviews / limit),
                },
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get all game states (admin)
 */
export async function getAllGameStates(req, res, next) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        const gameStates = await GameState.getAllGameStates({ limit, offset });

        res.json({
            game_states: gameStates,
            pagination: { page, limit },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Delete game state (admin)
 */
export async function deleteGameState(req, res, next) {
    try {
        const { id } = req.params;

        const deleted = await GameState.delete(id);

        if (!deleted) {
            return res.status(404).json({ error: "Game state not found" });
        }

        res.json({ message: "Game state deleted successfully" });
    } catch (error) {
        next(error);
    }
}
