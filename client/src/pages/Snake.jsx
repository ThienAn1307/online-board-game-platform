import { useState } from "react";
import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "../components/game/MoveEnterControlPanel";
import { initSnake, generateFood } from "../lib/games/snake";

export default function Snake() {
  const rows = 15;
  const cols = 15;
  
  const initialSnake = initSnake(rows, cols);
  
  const [snake, setSnake] = useState(initialSnake);
  const [food, setFood] = useState(() => generateFood(rows, cols, initialSnake));

  // Xử lý các hành động từ ControlPanel
  const handleAction = (action) => {
    console.log("Action:", action);
  };

  // Tạo dữ liệu cho MatrixBoard
  const gridData = {};
  
  // Thêm rắn vào grid
  snake.forEach((segment, index) => {
    gridData[`${segment.row}-${segment.col}`] = {
      type: "snake",
      isHead: index === 0,
    };
  });
  
  // Thêm food vào grid
  if (food) {
    gridData[`${food.row}-${food.col}`] = { type: "food" };
  }

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Snake Game</h1>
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
    </div>
  );
}