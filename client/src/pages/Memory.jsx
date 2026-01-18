import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import { useGameController } from "@/hooks/useGameController";
import { memoryControllerAction, initMemoryGame, pieceRevealedDurationMilisecs } from "@/lib/games/memory";
import { toast, Toaster } from "sonner";
import { useSearchParams } from "react-router-dom";

export default function Memory() {
  const [searchParams] = useSearchParams();
  const rows = parseInt(searchParams.get("rows") || "3");
  const cols = parseInt(searchParams.get("cols") || "4");

  const [state, setState] = useState(() => initMemoryGame(rows, cols));
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  // Reset game if rows/cols change
  useEffect(() => {
    setState(initMemoryGame(rows, cols));
    setRunning(false);
  }, [rows, cols]);

  const controllerAction = (action) => {
    // Use functional setState so memoryControllerAction always receives latest state
    try {
      setState((prev) => {
        const newState = memoryControllerAction(prev, action);

        // If the game logic returned a pendingHide, schedule hiding here in component scope
        if (newState && newState.pendingHide) {
          const { firstPos, secondPos } = newState.pendingHide;
          setTimeout(() => {
            setState((p) => {
              const grid = { ...p.gridData };
              if (firstPos && Object.prototype.hasOwnProperty.call(grid, firstPos)) {
                grid[firstPos] = { ...grid[firstPos], isRevealed: false };
              }
              if (secondPos && Object.prototype.hasOwnProperty.call(grid, secondPos)) {
                grid[secondPos] = { ...grid[secondPos], isRevealed: false };
              }
              return { ...p, gridData: grid, isHiding: false, pendingHide: null };
            });
          }, pieceRevealedDurationMilisecs);
        }

        // Check win condition
        if (newState.matchedPieces === newState.rows * newState.cols) {
          toast.success(`Đã tìm tất cả các cặp! Điểm: ${newState.score || 0}`);
          setRunning(false);
          // submit once
          if (!submittedRef.current) {
            submittedRef.current = true;
            const elapsed = startRef.current ? Math.round((Date.now() - startRef.current) / 1000) : 0;
            submitScore("memory", newState.score || 0, { time_elapsed: elapsed }).catch(() => {});
          }
        }

        return newState;
      });
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Keyboard/gamepad handler using shared hook
  const { handleAction } = useGameController((action) => {
    if (action === "BACK") {
      // Restart the game
      setState(initMemoryGame(rows, cols));
      setRunning(false);
      return;
    }

    // If not running, only ENTER starts the timer/game
    if (!running) {
      if (action === "ENTER") {
        if (state.timeLeft && state.timeLeft > 0) {
          setRunning(true);
          if (!startRef.current) startRef.current = Date.now();
        }
      }
      return;
    }

    if ((state.timeLeft || 0) <= 0) return;

    controllerAction(action);
  });

  // Timer effect
  useEffect(() => {
    if (running) {
      if (intervalRef.current) return;
      intervalRef.current = setInterval(() => {
        setState((prev) => {
          if (!prev || (prev.timeLeft || 0) <= 0) return prev;
          const next = { ...prev, timeLeft: Math.max(0, (prev.timeLeft || 0) - 1) };
          if (next.timeLeft === 0) {
            toast(`Hết giờ! Điểm đạt được: ${next.score || 0}`);
            setRunning(false);
          }
          return next;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running]);

  // Reset start/submitted when new game initialized
  useEffect(() => {
    if (!running && state.timeLeft === 60) {
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [state.timeLeft, running]);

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
        <MoveEnterControlPanel
          onAction={(action) => {
            if (action === "BACK") {
              setState(initMemoryGame(rows, cols));
              setRunning(false);
              return;
            }

            // If not running, only ENTER starts the timer/game
            if (!running) {
              if (action === "ENTER") {
                if (state.timeLeft && state.timeLeft > 0) {
                  setRunning(true);
                }
              }
              return;
            }

            if ((state.timeLeft || 0) <= 0) return;

            controllerAction(action);
          }}
        />
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Score: {state.score || 0}
        <div>Time: {state.timeLeft ?? 0}s</div>
        <div>Matches Found: {(state.matchedPieces || 0) / 2} / {(state.rows * state.cols) / 2}</div>
      </div>
    </div>
  );
}
