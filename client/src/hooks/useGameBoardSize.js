import { useState, useEffect, useMemo } from 'react';
import { getGameByType, fetchGames, subscribeToCache } from '@/lib/gamesCache';

/**
 * Hook to get board size for a game
 * @param {string} gameType - Game type (e.g., 'gomoku', 'snake', 'memory')
 * @param {Object} defaultSize - Default size if not found
 * @returns {Object} { width, height, loading }
 */
export function useGameBoardSize(gameType, defaultSize = { width: 10, height: 10 }) {
    // Memoize defaultSize to prevent unnecessary re-renders
    const memoizedDefaultSize = useMemo(() => ({
        width: defaultSize.width,
        height: defaultSize.height
    }), [defaultSize.width, defaultSize.height]);
    const [boardSize, setBoardSize] = useState(memoizedDefaultSize);
    const [loading, setLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        const fetchBoardSize = async () => {
            try {
                setLoading(true);
                console.log(`[useGameBoardSize] Fetching board size for: ${gameType}`);
                // Always fetch fresh data when refreshTrigger changes
                await fetchGames();
                const game = getGameByType(gameType);

                console.log(`[useGameBoardSize] Game data:`, game);

                if (game && game.board_size) {
                    console.log(`[useGameBoardSize] Setting board size:`, game.board_size);
                    setBoardSize(game.board_size);
                } else {
                    console.log(`[useGameBoardSize] Using default size:`, memoizedDefaultSize);
                    setBoardSize(memoizedDefaultSize);
                }
            } catch (error) {
                console.error('Failed to get board size:', error);
                setBoardSize(memoizedDefaultSize);
            } finally {
                setLoading(false);
            }
        };

        fetchBoardSize();
    }, [gameType, memoizedDefaultSize, refreshTrigger]);

    // Subscribe to cache clear events
    useEffect(() => {
        const unsubscribe = subscribeToCache(() => {
            // Trigger re-fetch when cache is cleared
            setRefreshTrigger(prev => prev + 1);
        });

        return unsubscribe;
    }, []);

    return { ...boardSize, loading };
}
