import { useState, useEffect } from 'react';
import { getGameByType } from '@/lib/gamesCache';

/**
 * Hook to get board size for a game
 * @param {string} gameType - Game type (e.g., 'gomoku', 'snake', 'memory')
 * @param {Object} defaultSize - Default size if not found
 * @returns {Object} { width, height, loading }
 */
export function useGameBoardSize(gameType, defaultSize = { width: 10, height: 10 }) {
    const [boardSize, setBoardSize] = useState(defaultSize);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBoardSize = () => {
            try {
                const game = getGameByType(gameType);
                if (game && game.board_size) {
                    setBoardSize(game.board_size);
                } else {
                    setBoardSize(defaultSize);
                }
            } catch (error) {
                console.error('Failed to get board size:', error);
                setBoardSize(defaultSize);
            } finally {
                setLoading(false);
            }
        };

        fetchBoardSize();
    }, [gameType, defaultSize.width, defaultSize.height]);

    return { ...boardSize, loading };
}
