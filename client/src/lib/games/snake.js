export function snakeControllerAction(state, action) {
  const { snake, food, direction, rows, cols, gameOver, score } = state;

  // Game Over không thể thao tác
  if (gameOver && action !== 'BACK') {
    return state;
  }

  // Reset game khi nhấn 'BACK'
  if (action === 'BACK') {
    return initSnakeGame(rows, cols);
  }

  // Thay đổi hướng
  let newDirection = direction;
  switch (action) {
    // Thay đổi hướng nếu không ngược
    case 'UP':
      if (direction !== 'DOWN') newDirection = 'UP';

      break;
    case 'DOWN':
      if (direction !== 'UP') newDirection = 'DOWN';
      break;
    case 'LEFT':
      if (direction !== 'RIGHT') newDirection = 'LEFT';
      break;
    case 'RIGHT':
      if (direction !== 'LEFT') newDirection = 'RIGHT';
      break;
    case 'ENTER':
      // Enter không làm gì trong trò chơi rắn
      return state;
  }

  return {
    ...state,
    direction: newDirection,
  };
}

// Khởi tạo con rắn ở giữa lưới
function initSnake(rows, cols) {
  return [
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) },
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) - 1 },
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) - 2 },
  ];
}

// Hàm tạo vị trí food ngẫu nhiên trong lưới
function generateFood(rows, cols, excludedCells = []) {
  // Tạo Set chứa các vị trí bị loại trừ để tra cứu nhanh
  const excludedPositions = new Set(
    excludedCells.map(cell => `${cell.row}-${cell.col}`)
  );
  
  // Tìm tất cả các ô trống có thể đặt food
  const availableCells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = `${row}-${col}`;
      if (!excludedPositions.has(key)) {
        availableCells.push({ row, col });
      }
    }
  }
  
  // Nếu không còn ô trống thì trả về null
  if (availableCells.length === 0) {
    return null;
  }
  
  // Random chọn 1 ô từ các ô trống
  const randomIndex = Math.floor(Math.random() * availableCells.length);
  return availableCells[randomIndex];
}

// Khởi tạo game state ban đầu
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
  };
}


// Hàm di chuyển rắn theo hướng cho trước
function moveSnake(snake, direction, rows, cols, food, score) {
  // Lấy vị trí đầu rắn hiện tại
  const head = snake[0];
  
  // Tính toán vị trí đầu mới dựa trên hướng di chuyển
  let newHead = { ...head };
  
  switch (direction) {
    case 'UP':
      newHead.row = head.row - 1;
      break;
    case 'DOWN':
      newHead.row = head.row + 1;
      break;
    case 'LEFT':
      newHead.col = head.col - 1;
      break;
    case 'RIGHT':
      newHead.col = head.col + 1;
      break;
    default:
      return { snake, gameOver: false };
  }
  
  // Kiểm tra va chạm với tường
  if (newHead.row < 0 || newHead.row >= rows || newHead.col < 0 || newHead.col >= cols) {
    return { snake, gameOver: true };
  }
  
  // Kiểm tra va chạm với chính mình
  const hitSelf = snake.some(
    segment => segment.row === newHead.row && segment.col === newHead.col
  );
  
  if (hitSelf) {
    return { snake, gameOver: true };
  }
  
  // Tạo rắn mới với đầu mới
  const newSnake = [newHead, ...snake];

  let newFood = food;
  let newScore = score;

  const ateFood = food && newHead.row === food.row && newHead.col === food.col;

  if (ateFood) {
    // Rắn ăn food, tăng điểm và tạo food mới
    newScore += 1;
    newFood = generateFood(rows, cols, newSnake);
  } else {
    newSnake.pop(); // Loại bỏ đuôi để giữ độ dài không đổi
  }
  return { 
    snake: newSnake, 
    food: newFood, 
    score: newScore, 
    gameOver: false 
  };
}

// Hàm xử lý logic tự động di chuyển rắn
export function updateGameState(currentState) {
  const { snake, direction, food, rows, cols, gameOver, score } = currentState;
  
  // Nếu game đã kết thúc hoặc chưa có hướng di chuyển thì không làm gì
  if (gameOver || !direction) {
    return currentState;
  }
  
  // Di chuyển rắn theo hướng hiện tại
  const result = moveSnake(snake, direction, rows, cols, food, score);
  
  // Nếu game over
  if (result.gameOver) {
    return {
      ...currentState,
      gameOver: true,
    };
  }
  
  // Di chuyển bình thường
  return {
    ...currentState,
    snake: result.snake,
    food: result.food,
    score: result.score,
  };
}
