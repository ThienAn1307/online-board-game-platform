import React, { useState } from "react";
import { MatrixBoard } from "../components/game/MatrixBoard";
import { ControlPanel } from "../components/game/ControlPanel";
import { useGameController } from "../hooks/useGameController";

export default function GamePlayground() {
  const [rows, setRows] = useState(10);
  const [cols, setCols] = useState(10);
  const [cursor, setCursor] = useState({ row: 0, col: 0 });

  // Example game logic: Move the cursor
  const handleAction = (action) => {
    setCursor((prev) => {
      let newRow = prev.row;
      let newCol = prev.col;

      switch (action) {
        case "UP":
          newRow = Math.max(0, newRow - 1);
          break;
        case "DOWN":
          newRow = Math.min(rows - 1, newRow + 1);
          break;
        case "LEFT":
          newCol = Math.max(0, newCol - 1);
          break;
        case "RIGHT":
          newCol = Math.min(cols - 1, newCol + 1);
          break;
        // ENTER, BACK, HINT can be handled here for other logic
        default:
          console.log("Action received:", action);
          break;
      }

      return { row: newRow, col: newCol };
    });
  };

  const { handleAction: controllerAction } = useGameController(handleAction);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-8 flex flex-col items-center gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Game Core Playground</h1>
        <p className="text-slate-500">
          Member 3: Matrix Board & Controller Prototype
        </p>
      </div>

      <div className="flex gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Rows</label>
          <input
            type="number"
            value={rows}
            onChange={(e) => setRows(Number(e.target.value))}
            className="p-2 rounded border"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Cols</label>
          <input
            type="number"
            value={cols}
            onChange={(e) => setCols(Number(e.target.value))}
            className="p-2 rounded border"
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-center">
        {/* The Board */}
        <MatrixBoard rows={rows} cols={cols} cursorPosition={cursor} />

        {/* The Controller */}
        <ControlPanel onAction={controllerAction} />
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Cursor: {cursor.row}, {cursor.col}
      </div>
    </div>
  );
}
