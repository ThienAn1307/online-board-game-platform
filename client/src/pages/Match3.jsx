import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import ReviewStats from "@/components/reviews/ReviewStats";
import { MatrixBoard } from "../components/game/MatrixBoard";
import { GameOverCard } from "@/components/game/GameOverCard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useGameController } from "@/hooks/useGameController";
import {
  initMatch3Game,
  match3ControllerAction,
  handleCellClick,
} from "../lib/games/match3";
import { toast, Toaster } from "sonner";
import { useNavigate } from "react-router-dom";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { Button } from "@/components/ui/button";
import { GameControlsDialog } from "@/components/game/GameControlsDialog";
import { GameTimer } from "@/components/game/GameTimer";
import {
  MatrixMenuCell,
  MENU_OPTIONS,
  START_MENU_OPTIONS,
  getMenuPosition,
} from "@/components/game/matrix/MatrixMenuCell";

import {
  MatrixSlotCell,
  getSlotPosition,
} from "@/components/game/matrix/MatrixSlotCell";
import { useGameShell } from "@/hooks/useGameShell";
import { useGameSave } from "@/hooks/useGameSave";
import { useGameBoardSize } from "@/hooks/useGameBoardSize";

export default function Match3() {
  const navigate = useNavigate();

  // Get board size from game settings
  const { width: cols, height: rows } = useGameBoardSize("match3", {
    width: 8,
    height: 8,
  });

  // Debug log
  useEffect(() => {
    console.log("[Match3] Board size from hook:", cols, "x", rows);
  }, [cols, rows]);

  /* State managed by shell */

  const [state, setState] = useState(() => initMatch3Game(rows, cols));
  const [running, setRunning] = useState(false);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  const handleExit = () => {
    navigate("/game");
  };

  const { serverSaveData, fetchSaves, saveToSlot, loadFromSlot } =
    useGameSave("match3");

  const onConfirmSave = async (slotIndex) => {
    const preview = `Time: ${state.timeLeft}s | Score: ${state.score}`;
    const isCompleted = state.timeLeft === 0;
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

  const handleRestart = () => {
    setState(initMatch3Game(rows, cols));
    setRunning(false);
    shell.setUiState("PLAYING");
    submittedRef.current = false;
    startRef.current = null;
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
    onHint: () => {
      shell.setShowControls((prev) => !prev);
    },
    menuOptions: MENU_OPTIONS,
    startMenuOptions: START_MENU_OPTIONS,
  });

  const controllerAction = async (action) => {
    // Disable game controls if writing a review
    if (shell.isReviewing) return;

    if (shell.processShellAction(action)) return;

    if (action === "BACK" && shell.uiState === "PLAYING") {
      shell.setUiState("MENU");
      shell.setMenuCursor(0);
      setRunning(false);
      return;
    }

    if (shell.uiState === "PLAYING") {
      // Start timer on first move if not running
      // But Match3 usually has selection logic.
      // If action is ENTER (select), UP, DOWN, LEFT, RIGHT.
      if (
        !running &&
        ["ENTER", "UP", "DOWN", "LEFT", "RIGHT"].includes(action)
      ) {
        setRunning(true);
      }

      try {
        const result = await match3ControllerAction(state, action);
        if (result) setState(result);
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  const { handleAction: _unused } = useGameController(controllerAction);

  const getCandyStyle = (color) => {
    const colorMap = {
      red: "#EF4444",
      blue: "#3B82F6",
      green: "#10B981",
      yellow: "#F59E0B",
      purple: "#A855F7",
      orange: "#F97316",
    };
    return { backgroundColor: colorMap[color] || "#000" };
  };

  const onCellClick = (row, col) => {
    if (!running || (state.timeLeft || 0) <= 0) return;
    const newState = handleCellClick(state, { row, col });
    setState(newState);
  };

  const intervalRef = useRef(null);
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
            // submit score when time runs out
            if (!submittedRef.current) {
              submittedRef.current = true;
              const elapsed = startRef.current
                ? Math.round((Date.now() - startRef.current) / 1000)
                : 0;
              submitScore("match3", next.score || 0, {
                time_elapsed: elapsed,
              }).catch(() => {});
            }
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
  }, [running, shell.uiState]);

  // Reset start/submitted when new game initialized
  useEffect(() => {
    // If timeLeft equals initial value (60) and not running, treat as reset
    if (!running && state.timeLeft === 60) {
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [state.timeLeft, running]);

  /* renderCell logic updated to use shell state */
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

      const isSelected =
        state.selectedCell?.row === row && state.selectedCell?.col === col;

      return (
        <div
          className={`w-full h-full rounded-lg transition-all cursor-pointer ${
            isSelected ? "ring-2 ring-yellow-400 scale-125 shadow-lg z-10" : ""
          }`}
          style={getCandyStyle(data)}
          onClick={(e) => {
            e.stopPropagation();
            onCellClick(row, col);
          }}
        />
      );
    }

    return null;
  };

  const activeCursor = shell.activeCursor || state.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" richColors />
      <div className="flex flex-col justify-center items-center gap-2 mb-8 w-full max-w-4xl">
        <div className="flex justify-between items-start w-full">
          <div className="flex flex-col items-start gap-1">
            <h1 className="text-4xl font-black tracking-tight mb-2 bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Match 3 Game
            </h1>
            <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50"></span>

              <span>Swap candies to match 3 or more of the same color!</span>
            </div>
            <GameTimer
              running={running}
              timeLeft={state.timeLeft}
              visible={shell.uiState === "PLAYING"}
            />
          </div>

          <ReviewStats
            gameId="match3"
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
        open={shell.showControls}
        onOpenChange={shell.setShowControls}
        gameId="match3"
        title="Match 3 Controls"
      />

      <div className="flex flex-col md:flex-row gap-12 items-center grow">
        <div className="flex flex-col gap-8">
          <MatrixBoard
            rows={shell.uiState === "PLAYING" ? state.rows : MENU_ROWS}
            cols={shell.uiState === "PLAYING" ? state.cols : MENU_COLS}
            cursorPosition={activeCursor}
            gridData={state.gridData}
            renderCell={renderCell}
            showLines={shell.uiState === "PLAYING"}
            density="medium"
          />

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

        {state.timeLeft === 0 ? (
          <GameOverCard
            title="Time's Up!"
            description={`Score: ${state.score || 0}`}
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
