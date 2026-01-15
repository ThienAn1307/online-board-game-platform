import { useState, useEffect, useRef } from "react";
import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "../components/game/MoveEnterControlPanel";
import { initSnakeGame, updateGameState, snakeControllerAction } from "../lib/games/snake";

export default function Snake() {
  const rows = 15;
  const cols = 15;
  
  const [gameState, setGameState] = useState(() => initSnakeGame(rows, cols));
  
  const gameStateRef = useRef(gameState); // Lưu trữ gameState hiện tại
  const ifDirectionChangedRef = useRef(false); // Flag kiểm tra nếu đã đổi hướng trong frame hiện tại

  // Cập nhật ref mỗi khi gameState thay đổi
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // Logic di chuyển rắn tự động
  useEffect(() => {
    const interval = setInterval(() => {
      setGameState(prevState => updateGameState(prevState));
      
      // Mở Flag sau khi bắt đầu frame mới (rắn di chuyển xong)
      ifDirectionChangedRef.current = false;
    }, 200); // Di chuyển mỗi 200ms
    
    return () => clearInterval(interval);
  }, []);

  // Xử lý các hành động từ ControlPanel
  const handleAction = (action) => {
    // Nếu đã đổi hướng trong frame rồi thì bỏ qua (chặn bấm nhanh)
    if (ifDirectionChangedRef.current) return;
    
    setGameState(prevState => {
      const newState = snakeControllerAction(prevState, action);
      
      // Chỉ khoá chốt nếu hướng thực sự thay đổi
      if (newState.direction !== prevState.direction) {
        ifDirectionChangedRef.current = true;
      }
      
      return newState;
    });
  };

    // Xử lý keyboard input
  useEffect(() => {
    const handleKeyDown = (event) => {
      let action = null;
      
      switch (event.key) {
        case 'ArrowUp':
          action = 'UP';
          break;
        case 'ArrowDown':
          action = 'DOWN';
          break;
        case 'ArrowLeft':
          action = 'LEFT';
          break;
        case 'ArrowRight':
          action = 'RIGHT';
          break;
        default:
          return;
      }
      
      if (action) {
        event.preventDefault(); // Ngăn scroll khi nhấn arrow keys
        handleAction(action);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  // Tạo dữ liệu cho MatrixBoard
  const gridData = {};
  
  // Thêm rắn vào grid
  gameState.snake.forEach((segment, index) => {
    gridData[`${segment.row}-${segment.col}`] = {
      type: "snake",
      isHead: index === 0,
    };
  });
  
  // Thêm food vào grid
  if (gameState.food) {
    gridData[`${gameState.food.row}-${gameState.food.col}`] = { type: "food" };
  }

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <div className="flex flex-col justify-center items-center gap-2">
        <h1 className="text-3xl font-bold">Snake Game</h1>
        <div className="h-8 flex items-center justify-center">
          {gameState.gameOver && (
            <div className="text-red-600 text-xl font-bold">
              Game Over!
            </div>
          )}
          {!gameState.direction && !gameState.gameOver && (
            <div className="text-gray-500 text-sm">Press any arrow key to start</div>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-center">
        {/* Board */}
        <MatrixBoard
          rows={rows}
          cols={cols}
          gridData={gridData}
          renderCell={({ data }) => {
            if (data?.type === "snake") {
              return (
                <div
                  className={`w-full h-full flex items-center justify-center ${
                    data.isHead ? "bg-green-600" : "bg-green-500"
                  } rounded-sm`}
                >
                  {data.isHead && <span className="text-xl">🐍</span>}
                </div>
              );
            }
            if (data?.type === "food") {
              return (
                <div className="w-full h-full rounded-full bg-red-500 flex items-center justify-center shadow-lg">
                  <span className="text-2xl">🍎</span>
                </div>
              );
            }
            return null;
          }}
        />

        {/* Bảng điều khiển */}
        <MoveEnterControlPanel onAction={handleAction} />
      </div>
      
      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Score: {gameState.score}
      </div>
    </div>
  );
}