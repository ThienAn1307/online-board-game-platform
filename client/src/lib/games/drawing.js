/**
 * Logic for Drawing Board
 *
 * @param {Object} state - Current game state
 * @param {Record<string, string>} state.gridData - 'row-col': 'color'
 * @param {{row: number, col: number}} state.cursor - Current cursor position
 * @param {number} state.rows - Board rows
 * @param {number} state.cols - Board cols
 * @param {string} action - 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'ENTER' | 'BACK' | 'HINT'
 *
 * @returns {Object} New state (shallow copy of changed fields)
 */
export function drawingControllerAction(state, action) {
  const { gridData, cursor, rows, cols, showControls } = state;

  let newCursor = { ...cursor };
  let newGridData = { ...gridData };
  let newShowControls = showControls;

  const COLORS = ["black", "red", "blue", "green", "yellow", null]; // null is eraser

  switch (action) {
    case "UP":
      newCursor.row = Math.max(0, newCursor.row - 1);
      break;
    case "DOWN":
      newCursor.row = Math.min(rows - 1, newCursor.row + 1);
      break;
    case "LEFT":
      newCursor.col = Math.max(0, newCursor.col - 1);
      break;
    case "RIGHT":
      newCursor.col = Math.min(cols - 1, newCursor.col + 1);
      break;

    case "ENTER": {
      const key = `${newCursor.row}-${newCursor.col}`;
      const currentColor = newGridData[key] || null;
      const currentIndex = COLORS.indexOf(currentColor);
      const nextColor = COLORS[(currentIndex + 1) % COLORS.length];

      if (nextColor) {
        newGridData[key] = nextColor;
      } else {
        delete newGridData[key];
      }
      break;
    }
    case "HINT":
      newShowControls = !showControls;
      break;
  }

  return {
    cursor: newCursor,
    gridData: newGridData,
    rows,
    cols,
    showControls: newShowControls,
  };
}
