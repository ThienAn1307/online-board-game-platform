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
  const { menuCursor, showControls } = state;
  let newMenuCursor = menuCursor;
  let newShowControls = showControls;

  switch (action) {
    case "LEFT":
      newMenuCursor = menuCursor > 0 ? menuCursor - 1 : GAME_ITEMS.length - 1;
      break;
    case "RIGHT":
      newMenuCursor = menuCursor < GAME_ITEMS.length - 1 ? menuCursor + 1 : 0;
      break;
    case "ENTER":
      return {
        ...state,
        selectedGame: GAME_ITEMS[menuCursor],
      };
    case "BACK":
      break;
    case "HINT":
      newShowControls = !showControls;
      break;
    default:
      break;
  }

  return {
    ...state,
    menuCursor: newMenuCursor,
    showControls: newShowControls,
  };
};

export const GAME_ITEMS = [
  "gomoku5",
  "gomoku4",
  "gomoku3",
  "snake",
  "match3",
  "memory",
  "drawing",
];

export const getGameMenuPosition = (index, rows, cols, totalGames = GAME_ITEMS.length) => {
  // Try spacing 2 first
  let spacing = 2;
  let width = (totalGames - 1) * spacing + 1;
  let remaining = cols - width;

  // If spacing 2 yields odd remaining space (asymmetric), check if spacing 1 yields even remaining space (symmetric)
  if (remaining % 2 !== 0) {
    const width1 = (totalGames - 1) * 1 + 1;
    const remaining1 = cols - width1;
    if (remaining1 % 2 === 0) {
      spacing = 1;
      width = width1;
      remaining = remaining1;
    }
  }

  // Calculate startCol to center the content
  const startCol = Math.floor(remaining / 2);
  const startRow = Math.floor(rows / 2);

  return { row: startRow, col: startCol + index * spacing };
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
  default: [
    "Move: Use Keyboard or On Screen Arrow Keys to navigate",
    "Select: Keyboard or On Screen 'Enter' to open that game menu",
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

export const gameMenuInitialState = {
  menuCursor: 0,
  rows: 5,
  cols: 15,
  showControls: false,
};
