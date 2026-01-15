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
  const { cursor, rows, cols } = state;

  let newCursor = { ...cursor };
  let newState = { ...state };

  switch (action) {
    case 'UP':
      newCursor.row = Math.max(0, newCursor.row - 1);
      newState.cursor = newCursor;
      break;
    case 'DOWN':
      newCursor.row = Math.min(rows - 1, newCursor.row + 1);
      newState.cursor = newCursor;
      break;
    case 'LEFT':
      newCursor.col = Math.max(0, newCursor.col - 1);
      newState.cursor = newCursor;
      break;
    case 'RIGHT':
      newCursor.col = Math.min(cols - 1, newCursor.col + 1);
      newState.cursor = newCursor;
      break;
    case 'ENTER':
      // Handle candy selection via controller
      newState = handleCellClick(state, cursor);
      break;
    default:
      break;
  }

  return newState;
}

// Kiểm tra hai ô có kề nhau không
function areAdjacent(cell1, cell2) {
  const rowDiff = Math.abs(cell1.row - cell2.row);
  const colDiff = Math.abs(cell1.col - cell2.col);
  return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
};

// Hoán đổi hai viên kẹo nếu kề nhau
function swapCandies(gridData, cell1, cell2) {
  const key1 = `${cell1.row}-${cell1.col}`;
  const key2 = `${cell2.row}-${cell2.col}`;
  
  const newGridData = { ...gridData };
  const temp = newGridData[key1];
  newGridData[key1] = newGridData[key2];
  newGridData[key2] = temp;
  
  return newGridData;
};

// Xử lý khi người chơi nhấp vào một ô
export function handleCellClick(state, clickedCell) {
  const { selectedCell, gridData } = state;

  // Nếu chưa có ô nào được chọn, chọn ô hiện tại
  if (!selectedCell) {
    return {
      ...state,
      selectedCell: clickedCell
    };
  }

  // Nếu nhấp vào cùng một ô, bỏ chọn nó
  if (selectedCell.row === clickedCell.row && selectedCell.col === clickedCell.col) {
    return {
      ...state,
      selectedCell: null
    };
  }

  // Nếu nhấp vào ô kề nhau, hoán đổi chúng
  if (areAdjacent(selectedCell, clickedCell)) {
    const newGridData = swapCandies(gridData, selectedCell, clickedCell);
    return {
      ...state,
      gridData: newGridData,
      selectedCell: null
    };
  }

  // Nếu nhấp vào ô không kề nhau, chọn ô mới
  return {
    ...state,
    selectedCell: clickedCell
  };
};

export { areAdjacent };

const GRID_SIZE = 8;
const CANDY_COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];

/**
 * Initialize Match3 game state
 * 
 * @returns {Object} Initial game state with all properties
 */
export function initMatch3Game() {
  const gridData = {};
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const color = CANDY_COLORS[Math.floor(Math.random() * CANDY_COLORS.length)];
      gridData[`${row}-${col}`] = color;
    }
  }

  return {
    rows: GRID_SIZE,
    cols: GRID_SIZE,
    gridData,
    cursor: { row: 0, col: 0 },
    selectedCell: null,
  };
}

export { GRID_SIZE, CANDY_COLORS };
