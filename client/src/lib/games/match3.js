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
    case "UP":
      newCursor.row = Math.max(0, newCursor.row - 1);
      newState.cursor = newCursor;
      break;
    case "DOWN":
      newCursor.row = Math.min(rows - 1, newCursor.row + 1);
      newState.cursor = newCursor;
      break;
    case "LEFT":
      newCursor.col = Math.max(0, newCursor.col - 1);
      newState.cursor = newCursor;
      break;
    case "RIGHT":
      newCursor.col = Math.min(cols - 1, newCursor.col + 1);
      newState.cursor = newCursor;
      break;
    case "ENTER":
      // Handle candy selection via controller
      newState = handleCellClick(state, cursor);
      break;
    default:
      break;
  }

  return newState;
}

// Xóa tất cả các ô trong matches (set thành null)
function removeMatches(gridData, matches) {
  const newGrid = { ...gridData };
  matches.forEach(({ row, col }) => {
    newGrid[`${row}-${col}`] = null;
  });
  return newGrid;
}

// Xử lý kẹo rơi xuống lấp đầy các ô null, sau đó làm đầy phần trên cùng bằng kẹo mới
function applyGravityAndRefill(gridData, rows, cols) {
  const newGrid = { ...gridData };

  for (let col = 0; col < cols; col++) {
    const stack = [];
    // thu thập các viên kẹo không rỗng từ dưới lên trên
    for (let row = rows - 1; row >= 0; row--) {
      const key = `${row}-${col}`;
      const v = newGrid[key];
      if (v) stack.push(v);
    }

    // điền đầy cột từ dưới lên trên
    for (let row = rows - 1; row >= 0; row--) {
      const key = `${row}-${col}`;
      if (stack.length > 0) {
        newGrid[key] = stack.shift();
      } else {
        const color =
          CANDY_COLORS[Math.floor(Math.random() * CANDY_COLORS.length)];
        newGrid[key] = color;
      }
    }
  }

  return newGrid;
}

// Giải quyết tất cả các matches trong grid
function resolveMatchesCascade(gridData, rows, cols) {
  let current = { ...gridData };
  let totalScore = 0;
  let cascade = 0; // biến đếm số lần cascade (combo)
  const POINTS_PER_CANDY = 10;

  while (true) {
    const matches = findMatches(current, rows, cols);
    if (!matches || matches.length === 0) break;

    cascade += 1;
    const removedCount = matches.length;
    // Tính điểm: mỗi viên kẹo được nhân với số lần cascade để thưởng điểm cho combo
    const waveScore = removedCount * POINTS_PER_CANDY * cascade;
    totalScore += waveScore;

    current = removeMatches(current, matches);
    current = applyGravityAndRefill(current, rows, cols);
  }

  return { grid: current, score: totalScore };
}

// Kiểm tra hai ô có kề nhau không
function areAdjacent(cell1, cell2) {
  const rowDiff = Math.abs(cell1.row - cell2.row);
  const colDiff = Math.abs(cell1.col - cell2.col);
  return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

// Hoán đổi hai viên kẹo nếu kề nhau
function swapCandies(gridData, cell1, cell2) {
  const key1 = `${cell1.row}-${cell1.col}`;
  const key2 = `${cell2.row}-${cell2.col}`;

  const newGridData = { ...gridData };
  const temp = newGridData[key1];
  newGridData[key1] = newGridData[key2];
  newGridData[key2] = temp;

  return newGridData;
}

/**
 * Tìm tất cả các matches (3+ candies liên tiếp cùng màu)
 *
 * @param {Object} gridData - Grid data
 * @param {number} rows - Số hàng
 * @param {number} cols - Số cột
 * @returns {Array<{row: number, col: number}>} Danh sách các ô tạo thành match
 */
function findMatches(gridData, rows, cols) {
  const matched = new Set();

  // Kiểm tra hàng ngang
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols - 2; col++) {
      const color = gridData[`${row}-${col}`];
      if (!color) continue;

      let matchLength = 1;
      for (let i = col + 1; i < cols; i++) {
        if (gridData[`${row}-${i}`] === color) {
          matchLength++;
        } else {
          break;
        }
      }

      // Nếu có 3+ cùng màu, thêm vào danh sách matched
      if (matchLength >= 3) {
        for (let i = 0; i < matchLength; i++) {
          matched.add(`${row}-${col + i}`);
        }
      }
    }
  }

  // Kiểm tra hàng dọc
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows - 2; row++) {
      const color = gridData[`${row}-${col}`];
      if (!color) continue;

      let matchLength = 1;
      for (let i = row + 1; i < rows; i++) {
        if (gridData[`${i}-${col}`] === color) {
          matchLength++;
        } else {
          break;
        }
      }

      // Nếu có 3+ cùng màu, thêm vào danh sách matched
      if (matchLength >= 3) {
        for (let i = 0; i < matchLength; i++) {
          matched.add(`${row + i}-${col}`);
        }
      }
    }
  }

  // Chuyển Set thành Array với {row, col}
  return Array.from(matched).map((key) => {
    const [row, col] = key.split("-").map(Number);
    return { row, col };
  });
}

// Xử lý khi người chơi nhấp vào một ô
export function handleCellClick(state, clickedCell) {
  const { selectedCell, gridData, rows, cols } = state;

  // Nếu chưa có ô nào được chọn, chọn ô hiện tại
  if (!selectedCell) {
    return {
      ...state,
      selectedCell: clickedCell,
    };
  }

  // Nếu nhấp vào cùng một ô, bỏ chọn nó
  if (
    selectedCell.row === clickedCell.row &&
    selectedCell.col === clickedCell.col
  ) {
    return {
      ...state,
      selectedCell: null,
    };
  }

  // Nếu nhấp vào ô kề nhau, hoán đổi chúng
  if (areAdjacent(selectedCell, clickedCell)) {
    const newGridData = swapCandies(gridData, selectedCell, clickedCell);

    // Kiểm tra xem có tạo thành match không
    const matchesAfter = findMatches(newGridData, rows, cols);

    const keyA = `${selectedCell.row}-${selectedCell.col}`;
    const keyB = `${clickedCell.row}-${clickedCell.col}`;

    const matchKeys = new Set(matchesAfter.map((m) => `${m.row}-${m.col}`));
    const createdMatch = matchKeys.has(keyA) || matchKeys.has(keyB);

    if (!createdMatch) {
      // Invalid move: no match created by this swap. Keep grid unchanged, just deselect.
      return {
        ...state,
        selectedCell: null,
      };
    }

    // Nếu có match -> chấp nhận swap, rồi resolve cascades (remove + gravity + refill)
    const result = resolveMatchesCascade(newGridData, rows, cols);
    const finalGrid = result.grid;
    const gained = result.score || 0;
    return {
      ...state,
      gridData: finalGrid,
      score: (state.score || 0) + gained,
      selectedCell: null,
    };
  }

  // Nếu nhấp vào ô không kề nhau, chọn ô mới
  return {
    ...state,
    selectedCell: clickedCell,
  };
}

const GRID_SIZE = 8;
const CANDY_COLORS = ["red", "blue", "green", "yellow", "purple", "orange"];

/**
 * Initialize Match3 game state
 *
 * @param {number} rows - Number of rows
 * @param {number} cols - Number of columns
 * @returns {Object} Initial game state with all properties
 */
export function initMatch3Game(rows = GRID_SIZE, cols = GRID_SIZE) {
  const gridData = {};
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // Đảm bảo không có match ban đầu khi khởi tạo
      let color;
      do {
        color = CANDY_COLORS[Math.floor(Math.random() * CANDY_COLORS.length)];
      } while (
        // Kiểm tra trùng 2 ô bên trái
        (col >= 2 &&
          gridData[`${row}-${col - 1}`] === color &&
          gridData[`${row}-${col - 2}`] === color) ||
        // Kiểm tra trùng 2 ô bên trên
        (row >= 2 &&
          gridData[`${row - 1}-${col}`] === color &&
          gridData[`${row - 2}-${col}`] === color)
      );
      gridData[`${row}-${col}`] = color;
    }
  }

  return {
    rows,
    cols,
    gridData,
    cursor: { row: 0, col: 0 },
    selectedCell: null,
    score: 0,
    timeLeft: 60,
  };
}

export { GRID_SIZE, CANDY_COLORS };
