import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useEffect } from "react";
import { memoryControllerAction, initMemoryGame } from "@/lib/games/memory";
import { toast, Toaster } from "sonner";
import { useSearchParams } from "react-router-dom";

export default function Memory() {
  const [searchParams] = useSearchParams();
  const rows = parseInt(searchParams.get("rows") || "3");
  const cols = parseInt(searchParams.get("cols") || "4");

  const [state, setState] = useState(() => initMemoryGame(rows, cols));

  // Reset game if rows/cols change
  useEffect(() => {
    setState(initMemoryGame(rows, cols));
  }, [rows, cols]);

  const controllerAction = (action) => {
    try {
      const newState = memoryControllerAction(state, action, setState);
      setState(newState);

      // Check win condition
      if (newState.revealedPieces === newState.rows * newState.cols) {
        toast.success("You found all matches! 🎉");
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const renderCell = (cell) => {
    const { data } = cell;
    if (!data) return null;

    return (
      <div className="relative w-full h-full flex items-center justify-center text-xl perspective-1000">
        {/* Emoji Face (Front) */}
        <span
          className={`absolute inset-0 flex items-center justify-center select-none transition-all duration-500 backface-hidden ${
            data.isRevealed
              ? "opacity-100 rotate-0 scale-100"
              : "opacity-0 rotate-180 scale-50"
          }`}
        >
          {data.piece}
        </span>

        {/* Card Back (Back) */}
        <div
          className={`absolute inset-0 rounded-full bg-slate-300 dark:bg-slate-700 transition-all duration-500 backface-hidden ${
            data.isRevealed
              ? "opacity-0 -rotate-180 scale-50"
              : "opacity-100 rotate-0 scale-100"
          }`}
        />
      </div>
    );
  };

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Memory Game</h1>
        <div className="text-sm text-slate-500">Find all matching pairs!</div>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-center grow">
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
        Matches Found: {state.revealedPieces / 2} /{" "}
        {(state.rows * state.cols) / 2}
      </div>
    </div>
  );
}
