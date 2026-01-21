// Central cache for games list
let gamesCache = null;
let gamesCachePromise = null;
const cacheListeners = new Set();

/**
 * Subscribe to cache updates
 * @param {Function} listener - Callback function when cache is cleared
 * @returns {Function} Unsubscribe function
 */
export function subscribeToCache(listener) {
    cacheListeners.add(listener);
    return () => cacheListeners.delete(listener);
}

/**
 * Notify all listeners that cache was cleared
 */
function notifyCacheCleared() {
    cacheListeners.forEach(listener => listener());
}

/**
 * Fetch and cache games from API
 * @returns {Promise<Array>} List of games
 */
export async function fetchGames() {
    // Return cached data if available
    if (gamesCache) {
        return gamesCache;
    }

    // Return pending promise if already fetching
    if (gamesCachePromise) {
        return gamesCachePromise;
    }

    // Fetch games
    gamesCachePromise = (async () => {
        try {
            const response = await fetch('/api/games/types');
            if (!response.ok) {
                throw new Error('Failed to fetch games');
            }
            const data = await response.json();
            gamesCache = data.game_types || [];
            return gamesCache;
        } catch (error) {
            console.error('Failed to fetch games:', error);
            gamesCachePromise = null; // Allow retry
            throw error;
        }
    })();

    return gamesCachePromise;
}

/**
 * Get cached games or fetch if not cached
 * @returns {Array} List of games (may be empty if not yet loaded)
 */
export function getCachedGames() {
    return gamesCache || [];
}

/**
 * Get game by type
 * @param {string} type - Game type
 * @returns {Object|null} Game object or null if not found
 */
export function getGameByType(type) {
    const games = getCachedGames();
    return games.find(g => g.type === type) || null;
}

/**
 * Get game name by type
 * @param {string} type - Game type
 * @returns {string} Game name or formatted type if not found
 */
export function getGameName(type) {
    const game = getGameByType(type);
    if (game) {
        return game.name;
    }

    // Fallback: format type string
    return type
        .replace(/-/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Clear games cache (useful for testing or forced refresh)
 */
export function clearGamesCache() {
    gamesCache = null;
    gamesCachePromise = null;
    notifyCacheCleared();
}

/**
 * Legacy: Get array of game types for backward compatibility
 * @returns {Array<string>} Array of game types
 */
export function getGameTypes() {
    const games = getCachedGames();
    return games.map(g => g.type);
}
