import GameState from "../models/GameState.js";
import SystemSetting from "../models/SystemSetting.js";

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
        const settings = await SystemSetting.getAllSettings();

        const gameTypes = [
            { id: "connect5", name: "Connect 5", enabled: settings.game_connect5_enabled ?? true },
            { id: "connect4", name: "Connect 4", enabled: settings.game_connect4_enabled ?? true },
            { id: "tictactoe", name: "Tic-Tac-Toe", enabled: settings.game_tictactoe_enabled ?? true },
            { id: "snake", name: "Snake", enabled: settings.game_snake_enabled ?? true },
            { id: "match3", name: "Match 3", enabled: settings.game_match3_enabled ?? true },
            { id: "memory", name: "Memory Game", enabled: settings.game_memory_enabled ?? true },
        ];

        res.json({
            game_types: gameTypes,
            default_board_size: settings.default_board_size || { width: 10, height: 10 },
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
