import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState } from "react";
import { drawingControllerAction } from "@/lib/games/drawing";

export default function DrawingBoard() {
  const [state, setState] = useState({
    cursor: { row: 0, col: 0 },
    gridData: {},
    rows: 15,
    cols: 15,
  });

  const controllerAction = (action) => {
    const newState = drawingControllerAction(state, action);
    setState(newState);
  };

  const renderCell = (cell) => {
    return (
      <div
        className="w-full h-full rounded-full transition-colors duration-200"
        style={{
          backgroundColor: cell.data || "transparent",
          opacity: cell.data ? 0.8 : 0,
        }}
      />
    );
  };

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Drawing Board</h1>
        <div className="text-sm text-slate-500">
          Press ENTER to cycle colors (Black &rarr; Red &rarr; Blue &rarr; Green
          &rarr; Yellow &rarr; Erase)
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-center">
        {/* The Board */}
        <MatrixBoard
          rows={state.rows}
          cols={state.cols}
          cursorPosition={state.cursor}
          gridData={state.gridData}
          renderCell={renderCell}
        />

        {/* The Controller */}
        <MoveEnterControlPanel onAction={controllerAction} />
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Cursor: {state.cursor.row}, {state.cursor.col}
      </div>
    </div>
  );
}
