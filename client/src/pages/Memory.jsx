import { MatrixBoard } from "../components/game/MatrixBoard";
import ReviewStats from "@/components/reviews/ReviewStats";
import { GameOverCard } from "@/components/game/GameOverCard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import { useGameController } from "@/hooks/useGameController";
import {
  memoryControllerAction,
  initMemoryGame,
  pieceRevealedDurationMilisecs,
} from "@/lib/games/memory";
import { toast, Toaster } from "sonner";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GameControlsDialog } from "@/components/game/GameControlsDialog";
import { useNavigate } from "react-router-dom";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { GameTimer } from "@/components/game/GameTimer";
import { MatrixMenuCell } from "@/components/game/matrix/MatrixMenuCell";

import { MatrixSlotCell } from "@/components/game/matrix/MatrixSlotCell";
import { useGameSave } from "@/hooks/useGameSave";
import { useGameShell } from "@/hooks/useGameShell";
import { useGameBoardSize } from "@/hooks/useGameBoardSize";

export default function Memory() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get board size from game settings (default fallback)
  const { width: defaultCols, height: defaultRows } = useGameBoardSize(
    "memory",
    { width: 8, height: 4 },
  );

  // Allow URL params to override, otherwise use admin settings
  const rows = searchParams.get("rows")
    ? parseInt(searchParams.get("rows"))
    : defaultRows || 4;
  const cols = searchParams.get("cols")
    ? parseInt(searchParams.get("cols"))
    : defaultCols || 8;

  /* State managed by shell: uiState, menuCursor, slotCursor, isReviewing */

  // Use a key to derive state from rows/cols instead of useEffect
  const gameKey = `${rows}x${cols}`;
  const gameKeyRef = useRef(gameKey);
  const [state, setState] = useState(() => initMemoryGame(rows, cols));
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const submittedRef = useRef(false);
  const startRef = useRef(null);
  const [error, setError] = useState(null);

  // Reset refs when gameKey changes
  useEffect(() => {
    if (gameKeyRef.current !== gameKey) {
      gameKeyRef.current = gameKey;
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [gameKey]);

  const handleRestart = () => {
    setState(initMemoryGame(rows, cols));
    setRunning(false);
    shell.setUiState("PLAYING");
    setError(null);
    submittedRef.current = false;
    startRef.current = null;
    gameKeyRef.current = gameKey;
  };

  const handleExit = () => {
    navigate("/game");
  };

  const { serverSaveData, fetchSaves, saveToSlot, loadFromSlot } = useGameSave(
    `memory${rows}x${cols}`,
  );

  const onConfirmSave = async (slotIndex) => {
    const preview = `Time: ${state.timeLeft}s | Score: ${state.score}`;
    const isCompleted =
      state.matchedPieces === state.rows * state.cols || state.timeLeft === 0;
    const success = await saveToSlot(
      slotIndex,
      state,
      preview,
      isCompleted,
      state.rows,
      state.cols,
    );
    if (success) shell.setUiState("MENU");
  };

  const onConfirmLoad = (slotIndex) => {
    loadFromSlot(slotIndex, (data) => {
      setState(data);
      setRunning(false);
      shell.setUiState("PLAYING");
    });
  };

  const MENU_ROWS = 3;
  const MENU_COLS = 8;

  const shell = useGameShell({
    rows: MENU_ROWS,
    cols: MENU_COLS,
    onRestart: handleRestart,
    onEnterSave: fetchSaves,
    onConfirmSave,
    onEnterLoad: fetchSaves,
    onConfirmLoad,
    onExit: handleExit,
    onHint: () =>
      setState((prev) => ({ ...prev, showControls: !prev.showControls })),
  });

  const controllerAction = async (action) => {
    if (shell.processShellAction(action)) return;

    if (action === "BACK" && shell.uiState === "PLAYING") {
      shell.setUiState("MENU");
      shell.setMenuCursor(0);
      setRunning(false);
      return;
    }

    if (shell.uiState === "PLAYING") {
      // If not running, only ENTER starts the timer/game
      if (
        !running &&
        ["ENTER", "UP", "DOWN", "LEFT", "RIGHT"].includes(action)
      ) {
        if (state.timeLeft && state.timeLeft > 0) {
          setRunning(true);
          if (!startRef.current) startRef.current = Date.now();
        }
        // If game is not running, and action is not ENTER, do nothing
        if (action !== "ENTER") return;
      }

      if ((state.timeLeft || 0) <= 0) return;

      // Use functional setState so memoryControllerAction always receives latest state
      setState((prev) => {
        try {
          const newState = memoryControllerAction(prev, action);

          // If the game logic returned a pendingHide, schedule hiding here in component scope
          if (newState && newState.pendingHide) {
            const { firstPos, secondPos } = newState.pendingHide;
            setTimeout(() => {
              setState((p) => {
                const grid = { ...p.gridData };
                if (
                  firstPos &&
                  Object.prototype.hasOwnProperty.call(grid, firstPos)
                ) {
                  grid[firstPos] = { ...grid[firstPos], isRevealed: false };
                }
                if (
                  secondPos &&
                  Object.prototype.hasOwnProperty.call(grid, secondPos)
                ) {
                  grid[secondPos] = { ...grid[secondPos], isRevealed: false };
                }
                return {
                  ...p,
                  gridData: grid,
                  isHiding: false,
                  pendingHide: null,
                };
              });
            }, pieceRevealedDurationMilisecs);
          }

          // Check win condition
          if (newState.matchedPieces === newState.rows * newState.cols) {
            toast.success(
              `Whoo! All pairs found! Score: ${newState.score || 0}`,
            );
            setRunning(false);
            // submit once
            if (!submittedRef.current) {
              submittedRef.current = true;
              const elapsed = startRef.current
                ? Math.round((Date.now() - startRef.current) / 1000)
                : 0;
              submitScore("memory", newState.score || 0, {
                time_elapsed: elapsed,
              }).catch(() => {});
            }
          }
          setError(null);
          return newState;
        } catch (err) {
          setError(err.message);
          toast.error(err.message);
          return prev; // Return previous state on error
        }
      });
    }
  };

  // Keyboard/gamepad handler using shared hook
  const { handleAction } = useGameController((action) => {
    // Disable game controls if writing a review
    if (shell.isReviewing) return;

    controllerAction(action);
  });

  // Timer effect
  useEffect(() => {
    if (running && shell.uiState === "PLAYING") {
      if (intervalRef.current) return;
      intervalRef.current = setInterval(() => {
        setState((prev) => {
          if (!prev || (prev.timeLeft || 0) <= 0) return prev;
          const next = {
            ...prev,
            timeLeft: Math.max(0, (prev.timeLeft || 0) - 1),
          };
          if (next.timeLeft === 0) {
            setRunning(false);
          }
          return next;
        });
      }, 1000);
    } else {
      // Pause timer if not running or not in playing state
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
  }, [running, shell.uiState]);

  // Reset start/submitted when new game initialized
  useEffect(() => {
    if (!running && state.timeLeft === 60) {
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [state.timeLeft, running]);

  const renderCell = ({ data, row, col }) => {
    const cell = { data, row, col };
    if (shell.uiState === "MENU" || shell.uiState === "START_SCREEN") {
      const menuNode = MatrixMenuCell({
        cell,
        rows: MENU_ROWS,
        cols: MENU_COLS,
        menuCursor: shell.menuCursor,
        options: shell.currentOptions,
      });
      if (menuNode) return menuNode;
    }

    if (shell.uiState === "SAVE_SELECT" || shell.uiState === "LOAD_SELECT") {
      const slotNode = MatrixSlotCell({
        cell,
        slotCursor: shell.slotCursor,
        serverSaveData,
      });
      if (slotNode) return slotNode;
      return null;
    }

    if (shell.uiState === "PLAYING") {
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
    }

    return null;
  };

  const activeCursor = shell.activeCursor || state.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center gap-2 mb-8 w-full max-w-4xl">
        <div className="flex justify-between items-start w-full">
          <div className="flex flex-col items-start gap-1">
            <h1 className="text-4xl font-black tracking-tight mb-2 bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Memory Game
            </h1>
            <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50"></span>
              Find all matching pairs!
            </div>
            <GameTimer
              running={running}
              timeLeft={state.timeLeft}
              visible={shell.uiState === "PLAYING"}
            />
          </div>

          <ReviewStats
            gameId={`memory`}
            isDialogOpen={shell.isDialogOpen}
            setIsDialogOpen={shell.setIsDialogOpen}
          />
        </div>

        {shell.uiState !== "PLAYING" && (
          <div className="text-xs font-bold text-primary animate-pulse tracking-widest mt-4 bg-primary/10 px-3 py-1 rounded-full">
            {shell.uiState === "START_SCREEN"
              ? "START MENU"
              : shell.uiState === "MENU"
                ? "PAUSE MENU"
                : shell.uiState === "SAVE_SELECT"
                  ? "SELECT SLOT TO SAVE"
                  : "SELECT SLOT TO LOAD"}
          </div>
        )}
      </div>

      <GameControlsDialog
        open={state.showControls}
        onOpenChange={(open) => {
          if (!open) controllerAction("HINT");
        }}
        gameId="memory"
        title="Memory Controls"
      />

      <div className="flex flex-col md:flex-row gap-12 items-center grow">
        <div className="flex flex-col gap-8">
          {/* The Board */}

          <MatrixBoard
            rows={shell.uiState === "PLAYING" ? state.rows : MENU_ROWS}
            cols={shell.uiState === "PLAYING" ? state.cols : MENU_COLS}
            cursorPosition={activeCursor}
            gridData={state.gridData}
            renderCell={renderCell}
            showLines={shell.uiState === "PLAYING"}
            density="medium"
          />

          {/* Info Card - Only visible in non-PLAYING states */}
          <GameInfoCard
            visible={shell.uiState !== "PLAYING"}
            title={
              shell.uiState === "MENU" || shell.uiState === "START_SCREEN"
                ? shell.currentOptions[shell.menuCursor]?.label
                : shell.uiState === "SAVE_SELECT"
                  ? `Save to Slot ${shell.slotCursor + 1}`
                  : shell.uiState === "LOAD_SELECT"
                    ? `Load from Slot ${shell.slotCursor + 1}`
                    : "Game Menu"
            }
            description={
              shell.uiState === "MENU" || shell.uiState === "START_SCREEN" ? (
                "Select an option using basic controls."
              ) : shell.uiState === "SAVE_SELECT" ||
                shell.uiState === "LOAD_SELECT" ? (
                serverSaveData.slots[shell.slotCursor] ? (
                  <>
                    <div className="font-semibold">
                      {new Date(
                        serverSaveData.slots[shell.slotCursor].timestamp,
                      ).toLocaleTimeString()}
                    </div>
                    <div className="text-sm mt-1">
                      {serverSaveData.slots[shell.slotCursor].preview}
                    </div>
                  </>
                ) : (
                  "Empty Slot"
                )
              ) : (
                ""
              )
            }
          />
        </div>

        {/* The Controller */}
        {state.revealedPieces === state.rows * state.cols ||
        state.timeLeft === 0 ? (
          <GameOverCard
            title={state.timeLeft === 0 ? "Time's Up!" : "Victory!"}
            description={
              state.timeLeft === 0
                ? `Score: ${state.score || 0}`
                : "You found all matches! 🎉"
            }
            onRestart={handleRestart}
            onExit={shell.handleExit}
          />
        ) : (
          <MoveEnterControlPanel onAction={controllerAction} />
        )}
      </div>
    </div>
  );
}
