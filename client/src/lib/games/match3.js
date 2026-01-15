/**
 * Pure Game Logic for Match3
 *
 * @param {Object} state - Current game state
 * @param {Record<string, string>} state.gridData - 'row-col': color
 * @param {{row: number, col: number}} state.cursor - Current cursor position
 * @param {string} action - 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'ENTER'
 *
 * @returns {Object} New state
 */
export function match3ControllerAction(state, action) {
  const { gridData, cursor } = state;

  let newCursor = { ...cursor };

  switch (action) {
    case 'UP':
      newCursor.row = Math.max(0, newCursor.row - 1);
      break;
    case 'DOWN':
      newCursor.row = Math.min(GRID_SIZE - 1, newCursor.row + 1);
      break;
    case 'LEFT':
      newCursor.col = Math.max(0, newCursor.col - 1);
      break;
    case 'RIGHT':
      newCursor.col = Math.min(GRID_SIZE - 1, newCursor.col + 1);
      break;
    case 'ENTER':
      // TODO: Handle candy selection
      break;
    default:
      break;
  }

  return {
    ...state,
    cursor: newCursor
  };
}

const GRID_SIZE = 8;
const CANDY_COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];

export const createInitialBoard = () => {
  const gridData = {};
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const color = CANDY_COLORS[Math.floor(Math.random() * CANDY_COLORS.length)];
      gridData[`${row}-${col}`] = color;
    }
  }
  return gridData;
};

export { GRID_SIZE, CANDY_COLORS };
