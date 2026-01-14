// Khởi tạo con rắn ở giữa lưới
export function initSnake(rows, cols) {
  return [
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) },
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) - 1 },
    { row: Math.floor(rows / 2), col: Math.floor(cols / 2) - 2 },
  ];
}

// Hàm tạo vị trí food ngẫu nhiên trong lưới
export function generateFood(rows, cols, excludedCells = []) {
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