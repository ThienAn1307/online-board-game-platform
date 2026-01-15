/**
 * Pure Game Logic for Gomoku
 *
 * @param {Object} state - Current game state
 * @param {Record<string, "X" | "O">} state.gridData - 'row-col': 'X' | 'O'
 * @param {{row: number, col: number}} state.cursor - Current cursor position
 * @param {'X' | 'O'} state.currentPlayer - Whose turn it is
 * @param {number} state.rows - Board rows
 * @param {number} state.cols - Board cols
 * @param {string} state.winner - The winner of the game
 * @param {string} action - 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'ENTER' | 'BACK' | 'HINT'
 *
 * @returns {Object} New state (shallow copy of changed fields)
 * @throws {Error} If the action is invalid
 */
export function gomokuControllerAction(state, action) {
  const {
    gridData,
    cursor,
    currentPlayer,
    winner,
    rows,
    cols,
    winCondition,
    showControls,
  } = state;

  let newCursor = { ...cursor };
  let newGridData = { ...gridData };
  let nextPlayer = currentPlayer;
  let newWinner = winner;
  let newShowControls = showControls;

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
      if (winner) throw new Error("Game already won");

      try {
        const moveResult = makeMove(state, cursor.row, cursor.col);
        if (moveResult.winner)
          return { ...moveResult, showControls: newShowControls };

        const computerMoveResult = makeRandomLegalMove(moveResult);
        if (computerMoveResult)
          return { ...computerMoveResult, showControls: newShowControls };
      } catch (error) {
        throw error;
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
    currentPlayer: nextPlayer,
    winner: newWinner,
    rows,
    cols,
    winCondition,
    showControls: newShowControls,
  };
}

/**
 * Checks if the last move resulted in a win (5 in a row).
 */
function checkWin(grid, row, col, player, maxRows, maxCols, winCondition = 5) {
  const directions = [
    [0, 1], // Horizontal
    [1, 0], // Vertical
    [1, 1], // Diagonal Down-Right
    [1, -1], // Diagonal Down-Left
  ];

  for (const [dr, dc] of directions) {
    let count = 1;

    // Check forward
    for (let i = 1; i < winCondition; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (grid[`${r}-${c}`] === player) count++;
      else break;
    }

    // Check backward
    for (let i = 1; i < winCondition; i++) {
      const r = row - dr * i;
      const c = col - dc * i;
      if (grid[`${r}-${c}`] === player) count++;
      else break;
    }

    if (count >= winCondition) {
      console.log("Player ", player, " wins!");
      return true;
    }
  }

  return false;
}

/**
 *
 * @param {Object} state - The current game state
 * @param {Object} state.gridData - The grid data
 * @param {Object} state.cursor - The cursor position
 * @param {"X" | "O"} state.currentPlayer - The current player
 * @param {number} state.rows - The number of rows
 * @param {number} state.cols - The number of columns
 * @param {number} row - The row of the move
 * @param {number} col - The column of the move
 * @returns {Object} The new game state after the move
 * @throws {Error} If the cell is already occupied
 */
function makeMove(state, row, col) {
  const { gridData, cursor, currentPlayer, rows, cols, winCondition } = state;

  const newGridData = { ...gridData };
  if (gridData[`${row}-${col}`]) throw new Error("Cell already occupied");

  // Place move
  newGridData[`${row}-${col}`] = currentPlayer;

  // Check win
  if (
    checkWin(newGridData, row, col, currentPlayer, rows, cols, winCondition)
  ) {
    return {
      cursor,
      gridData: newGridData,
      currentPlayer: currentPlayer === "X" ? "O" : "X",
      winner: currentPlayer,
      rows,
      cols,
      winCondition,
    };
  }

  // Toggle turn
  const newPlayer = currentPlayer === "X" ? "O" : "X";

  return {
    cursor,
    gridData: newGridData,
    currentPlayer: newPlayer,
    winner: null,
    rows,
    cols,
    winCondition,
  };
}

/**
 *
 * @param {Object} state - The current game state
 * @param {Object} state.gridData - The grid data
 * @param {Object} state.cursor - The cursor position
 * @param {"X" | "O"} state.currentPlayer - The current player
 * @param {number} state.rows - The number of rows
 * @param {number} state.cols - The number of columns
 * @returns {Object} The new game state after the move
 */
function makeRandomLegalMove(state) {
  const { gridData, cursor, currentPlayer, rows, cols } = state;

  const { row, col } = generateRandomLegalMove(state);

  // {row, col} should be legal, but try catch for good measure
  try {
    const moveResult = makeMove(state, row, col);
    return moveResult;
  } catch (error) {
    console.error(error);
  }
}

/**
 * Generate a random legal move for the computer.
 *
 * @param {Object} state - The current game state
 * @param {Object} state.gridData - The grid data
 * @param {Object} state.cursor - The cursor position
 * @param {"X" | "O"} state.currentPlayer - The current player
 * @param {number} state.rows - The number of rows
 * @param {number} state.cols - The number of columns
 * @returns {{ row: number, col: number, player: "X" | "O" }}
 */
function generateRandomLegalMove(state) {
  const { gridData, cursor, currentPlayer, rows, cols } = state;

  const emptyCells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = `${row}-${col}`;
      if (!gridData[key]) emptyCells.push({ row, col });
    }
  }

  const randomIndex = Math.floor(Math.random() * emptyCells.length);
  const { row, col } = emptyCells[randomIndex];

  return { row, col, player: currentPlayer };
}
