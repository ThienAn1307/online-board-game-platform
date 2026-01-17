/**
 * Pure Game Logic for Snake Game
 *
 * @param {Object} state - Current game state
 * @param {Array<{row: number, col: number}>} state.snake - Array of snake segments
 * @param {{row: number, col: number}} state.food - Food position
 * @param {'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null} state.direction - Current direction
 * @param {boolean} state.gameOver - Game over status
 * @param {number} state.score - Current score
 * @param {number} state.rows - Board rows
 * @param {number} state.cols - Board cols
 * @param {string} action - 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'ENTER' | 'BACK'
 *
 * @returns {Object} New state (shallow copy of changed fields)
 */
export function snakeControllerAction(state, action) {
  const { snake, food, direction, rows, cols, gameOver, score, showControls } =
    state;

  // Toggle hints - allowed anytime
  if (action === "HINT") {
    return {
      ...state,
      showControls: !showControls,
    };
  }

  // Game Over - only BACK action allowed (and HINT handled above)
  if (gameOver && action !== "BACK") {
    return state;
  }

  // Reset game when BACK is pressed
  if (action === "BACK") {
    return initSnakeGame(rows, cols);
  }

  // Change direction
  let newDirection = direction;
  switch (action) {
    case "UP":
      if (direction !== "DOWN") newDirection = "UP";
      break;
    case "DOWN":
      if (direction !== "UP") newDirection = "DOWN";
      break;
    case "LEFT":
      if (direction !== "RIGHT") newDirection = "LEFT";
      break;
    case "RIGHT":
      if (direction !== "LEFT") newDirection = "RIGHT";
      break;
    case "ENTER":
      // ENTER does nothing in snake game
      return state;
    default:
      return state;
  }

  return {
    ...state,
    direction: newDirection,
  };
}

/**
 * Initialize snake at the center of the grid
 *
 * @param {number} rows - Number of rows
 * @param {number} cols - Number of columns
 * @returns {Array<{row: number, col: number}>} Initial snake array
 */
function initSnake(rows, cols) {
  return [
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) },
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) - 1 },
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) - 2 },
  ];
}

/**
 * Generate random food position on the grid
 *
 * @param {number} rows - Number of rows
 * @param {number} cols - Number of columns
 * @param {Array<{row: number, col: number}>} excludedCells - Cells to exclude (snake body)
 * @returns {{row: number, col: number} | null} Food position or null if no space
 */
function generateFood(rows, cols, excludedCells = []) {
  // Create Set with excluded positions for fast lookup
  const excludedPositions = new Set(
    excludedCells.map((cell) => `${cell.row}-${cell.col}`)
  );

  // Find all empty cells where food can be placed
  const availableCells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = `${row}-${col}`;
      if (!excludedPositions.has(key)) {
        availableCells.push({ row, col });
      }
    }
  }

  // No empty cells left
  if (availableCells.length === 0) {
    return null;
  }

  // Randomly select one empty cell
  const randomIndex = Math.floor(Math.random() * availableCells.length);
  return availableCells[randomIndex];
}

/**
 * Initialize game state
 *
 * @param {number} rows - Number of rows
 * @param {number} cols - Number of columns
 * @returns {Object} Initial game state
 */
export function initSnakeGame(rows, cols) {
  const snake = initSnake(rows, cols);
  const food = generateFood(rows, cols, snake);
  return {
    snake,
    food,
    direction: null,
    gameOver: false,
    score: 0,
    rows,
    cols,
    showControls: false,
  };
}

/**
 * Move snake in the given direction
 *
 * @param {Array<{row: number, col: number}>} snake - Current snake array
 * @param {'UP' | 'DOWN' | 'LEFT' | 'RIGHT'} direction - Direction to move
 * @param {number} rows - Board rows
 * @param {number} cols - Board cols
 * @param {{row: number, col: number}} food - Food position
 * @param {number} score - Current score
 * @returns {{snake: Array, food: {row: number, col: number}, score: number, gameOver: boolean}} Move result
 */
function moveSnake(snake, direction, rows, cols, food, score) {
  // Get current head position
  const head = snake[0];

  // Calculate new head position based on direction
  let newHead = { ...head };

  switch (direction) {
    case "UP":
      newHead.row = head.row - 1;
      break;
    case "DOWN":
      newHead.row = head.row + 1;
      break;
    case "LEFT":
      newHead.col = head.col - 1;
      break;
    case "RIGHT":
      newHead.col = head.col + 1;
      break;
    default:
      return { snake, food, score, gameOver: false };
  }

  // Check wall collision
  if (
    newHead.row < 0 ||
    newHead.row >= rows ||
    newHead.col < 0 ||
    newHead.col >= cols
  ) {
    return { snake, food, score, gameOver: true };
  }

  // Check self collision
  const hitSelf = snake.some(
    (segment) => segment.row === newHead.row && segment.col === newHead.col
  );

  if (hitSelf) {
    return { snake, food, score, gameOver: true };
  }

  // Create new snake with new head
  const newSnake = [newHead, ...snake];

  let newFood = food;
  let newScore = score;

  const ateFood = food && newHead.row === food.row && newHead.col === food.col;

  if (ateFood) {
    // Snake ate food, increase score and generate new food
    newScore += 1;
    newFood = generateFood(rows, cols, newSnake);
  } else {
    // Remove tail to maintain length
    newSnake.pop();
  }

  return {
    snake: newSnake,
    food: newFood,
    score: newScore,
    gameOver: false,
  };
}

/**
 * Update game state automatically (called by interval)
 *
 * @param {Object} currentState - Current game state
 * @returns {Object} New state after automatic movement
 */
export function updateGameState(currentState) {
  const { snake, direction, food, rows, cols, gameOver, score } = currentState;

  // If game is over or no direction set, do nothing
  if (gameOver || !direction) {
    return currentState;
  }

  // Move snake in current direction
  const result = moveSnake(snake, direction, rows, cols, food, score);

  // Game over
  if (result.gameOver) {
    return {
      ...currentState,
      gameOver: true,
    };
  }

  // Normal movement
  return {
    ...currentState,
    snake: result.snake,
    food: result.food,
    score: result.score,
  };
}
