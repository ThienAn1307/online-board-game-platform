/**
 * Logic for Drawing Board
 *
 * @param {Object} state - Current game state
 * @param {Record<string, string>} state.gridData - 'row-col': 'color'
 * @param {{row: number, col: number}} state.cursor - Current cursor position
 * @param {number} state.rows - Board rows
 * @param {number} state.cols - Board cols
 * @param {string} state.hoveringGame - The game that the cursor is hovering over
 * @param {string} action - 'LEFT' | 'RIGHT' | 'ENTER' | 'BACK' | 'HINT'
 *
 * @returns {Object} New state (shallow copy of changed fields)
 */
export const gameMenuControllerAction = (state, action) => {
  const { gridData, cursor, rows, cols, hoveringGame, showControls } = state;
  let newGridData = { ...gridData };
  let newCursor = { ...cursor };
  let newHoveringGame = hoveringGame;
  let newShowControls = showControls;

  switch (action) {
    case "LEFT":
      newCursor.col = Math.max(0, cursor.col - 1);
      newHoveringGame = getHoveringGame(newCursor);
      break;
    case "RIGHT":
      newCursor.col = Math.min(cols - 1, cursor.col + 1);
      newHoveringGame = getHoveringGame(newCursor);
      break;
    case "ENTER":
      const gameAtCursor = getHoveringGame(cursor);
      if (gameAtCursor) {
        return {
          ...state,
          selectedGame: gameAtCursor,
        };
      }
      break;
    case "BACK":
      break;
    case "HINT":
      newShowControls = !showControls;
      break;
    default:
      break;
  }

  return {
    cursor: newCursor,
    gridData: newGridData,
    rows,
    cols,
    hoveringGame: newHoveringGame,
    showControls: newShowControls,
  };
};

export const gameMenuPositions = {
  gomoku5: { row: 2, col: 1 },
  gomoku4: { row: 2, col: 3 },
  gomoku3: { row: 2, col: 5 },
  snake: { row: 2, col: 7 },
  match3: { row: 2, col: 9 },
  memory: { row: 2, col: 11 },
  drawing: { row: 2, col: 13 },
};

export const gameControls = {
  gomoku5: [
    "Navigate: Use Keyboard or On Screen Arrow Keys",
    "Place Stone: Keyboard or On Screen 'Enter'",
    "Win: Connect 5 stones in a row",
  ],
  gomoku4: [
    "Navigate: Use Keyboard or On Screen Arrow Keys",
    "Place Stone: Keyboard or On Screen 'Enter'",
    "Win: Connect 4 stones in a row",
  ],
  gomoku3: [
    "Navigate: Use Keyboard or On Screen Arrow Keys",
    "Place Stone: Keyboard or On Screen 'Enter'",
    "Win: Connect 3 stones in a row",
  ],
  snake: [
    "Move: Use Keyboard or On Screen Arrow Keys to move the snake in a direction",
    "Goal: Eat food to grow",
    "Avoid: Walls and yourself",
  ],
  match3: [
    "Move: Use Keyboard or On Screen Arrow Keys",
    "Swap: Select adjacent item",
    "Goal: Match 3 or more items",
  ],
  memory: [
    "Move: Use Keyboard or On Screen Arrow Keys",
    "Flip Card: Keyboard or On Screen 'Enter'",
    "Goal: Find matching pairs",
    "Memory: Remember positions",
  ],
  drawing: [
    "Move: Use Keyboard or On Screen Arrow Keys",
    "Draw: Keyboard or On Screen 'Enter' to cycle between 5 different colors",
    "Creativity: Unlimited",
  ],
};

export const gameHints = {
  gomoku5: "Classic Gomoku: Connect 5 stones in a row to win!",
  gomoku4: "Gomoku Variation: Connect 4 stones in a row to win!",
  gomoku3: "Tic-Tac-Toe Style: Connect 3 stones in a row to win!",
  snake:
    "Control the snake to eat food and grow longer without hitting the walls or yourself.",
  match3: "Swap adjacent items to create lines of 3 or more matching types.",
  memory: "Flip cards to find matching pairs and clear the board.",
  drawing: "Express your creativity on a digital canvas.",
};

const getHoveringGame = (cursor) => {
  const { row, col } = cursor;

  const entry = Object.entries(gameMenuPositions).find(
    ([_, position]) => position.row === row && position.col === col
  );
  return entry ? entry[0] : null;
};

export const gameMenuInitialState = {
  cursor: { row: 2, col: 1 },
  gridData: {
    [`${gameMenuPositions.gomoku5.row}-${gameMenuPositions.gomoku5.col}`]:
      "gomoku5",
    [`${gameMenuPositions.gomoku4.row}-${gameMenuPositions.gomoku4.col}`]:
      "gomoku4",
    [`${gameMenuPositions.gomoku3.row}-${gameMenuPositions.gomoku3.col}`]:
      "gomoku3",
    [`${gameMenuPositions.snake.row}-${gameMenuPositions.snake.col}`]: "snake",
    [`${gameMenuPositions.match3.row}-${gameMenuPositions.match3.col}`]:
      "match3",
    [`${gameMenuPositions.memory.row}-${gameMenuPositions.memory.col}`]:
      "memory",
    [`${gameMenuPositions.drawing.row}-${gameMenuPositions.drawing.col}`]:
      "drawing",
  },
  rows: 5,
  cols: 15,
  hoveringGame: "gomoku5",
  showControls: false,
};
