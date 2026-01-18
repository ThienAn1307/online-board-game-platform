import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import { gomokuControllerAction } from "@/lib/games/gomoku";
import { X, Circle } from "lucide-react";
import { toast, Toaster } from "sonner";
import { useSearchParams } from "react-router-dom";

export default function Gomoku() {
  const [searchParams] = useSearchParams();
  const winCondition = parseInt(searchParams.get("k") || "5");

  const [state, setState] = useState({
    cursor: { row: 0, col: 0 },
    gridData: {},
    currentPlayer: "X",
    winner: null,
    rows: 10,
    cols: 10,
    winCondition,
  });

  const [error, setError] = useState(null);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  useEffect(() => {
    // Submit result once when there is a winner
    if (!submittedRef.current && state.winner) {
      submittedRef.current = true;
      try {
        // If player is 'X' treat as win (score 1), else 0
        const score = state.winner === "X" ? 1 : 0;
        const elapsed = startRef.current ? Math.round((Date.now() - startRef.current) / 1000) : 0;
        submitScore("gomoku", score, { time_elapsed: elapsed }).catch(() => {});
      } catch (e) {
        console.error(e);
      }
    }
  }, [state.winner]);

  const controllerAction = (action) => {
    // mark start time on first player action
    if (!startRef.current) startRef.current = Date.now();
    try {
      const newState = gomokuControllerAction(state, action);
      setState(newState);
      setError(null);
    } catch (error) {
      setError(error.message);
      toast.error(error.message);
      console.log(error.message);
    }
  };

  const renderCell = (cell) => {
    return (
      <div className="w-full h-full flex items-center justify-center">
        {cell.data &&
          (cell.data == "X" ? (
            <X className="w-4 h-4" color="blue" />
          ) : (
            <Circle className="w-4 h-4" color="red" />
          ))}
      </div>
    );
  };

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Gomoku</h1>
        <div className="text-sm text-slate-500">
          Make {state.winCondition} in a row to win!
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

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Player: {state.currentPlayer}
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Winner: {state.winner || "None"}
      </div>
    </div>
  );
}
