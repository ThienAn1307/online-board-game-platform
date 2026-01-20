import api from "./index.js";

/**
 * Get available game types
 * @returns {Promise<{game_types: Array, default_board_size: Object}>}
 */
export async function getGames() {
    try {
        const response = await api.get("/games/types");
        return response.data;
    } catch (error) {
        console.error("Failed to fetch games:", error);
        throw error;
    }
}

/**
 * Get game details by ID
 * @param {number} gameId - Game ID
 * @returns {Promise<Object>}
 */
export async function getGameById(gameId) {
    try {
        const response = await api.get(`/games/${gameId}`);
        return response.data;
    } catch (error) {
        console.error("Failed to fetch game:", error);
        throw error;
    }
}
