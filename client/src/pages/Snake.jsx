import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import ReviewStats from "@/components/reviews/ReviewStats";
import { MatrixBoard } from "../components/game/MatrixBoard";
import { GameOverCard } from "@/components/game/GameOverCard";
import MoveEnterControlPanel from "../components/game/MoveEnterControlPanel";
import {
  initSnakeGame,
  updateGameState,
  snakeControllerAction,
} from "../lib/games/snake";
import { useGameController } from "../hooks/useGameController";
import { Button } from "@/components/ui/button";
import { GameControlsDialog } from "@/components/game/GameControlsDialog";
import { useNavigate } from "react-router-dom";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { toast, Toaster } from "sonner";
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

export default function Snake() {
  const navigate = useNavigate();

  // Get board size from game settings
  const { width: cols, height: rows } = useGameBoardSize("snake", {
    width: 15,
    height: 15,
  });

  /* State managed by shell */

  const [state, setState] = useState(() => initSnakeGame(rows, cols));
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  const stateRef = useRef(state);
  const directionChangedRef = useRef(false);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (state.gameOver && !submittedRef.current) {
      submittedRef.current = true;
      const elapsed = startRef.current
        ? Math.round((Date.now() - startRef.current) / 1000)
        : 0;
      submitScore("snake", state.score || 0, { time_elapsed: elapsed }).catch(
        () => {},
      );
    }
  }, [state.gameOver, state.score]);

  // Track start time when direction first set, reset on restart
  useEffect(() => {
    if (state.direction && !startRef.current) {
      startRef.current = Date.now();
    }

    // If game is not over and direction is null, assume a restart and reset submitted/start
    if (!state.gameOver && !state.direction) {
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [state.direction, state.gameOver]);

  useEffect(() => {
    if (state.gameOver && !submittedRef.current) {
      submittedRef.current = true;
      const elapsed = startRef.current
        ? Math.round((Date.now() - startRef.current) / 1000)
        : 0;
      submitScore("snake", state.score || 0, { time_elapsed: elapsed }).catch(
        () => {},
      );
    }
  }, [state.gameOver, state.score]);

  // Track start time when direction first set, reset on restart
  useEffect(() => {
    if (state.direction && !startRef.current) {
      startRef.current = Date.now();
    }

    // If game is not over and direction is null, assume a restart and reset submitted/start
    if (!state.gameOver && !state.direction) {
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [state.direction, state.gameOver]);

  // Auto-move snake logic
  useEffect(() => {
    const interval = setInterval(() => {
      if (!running) return; // Only run if game is "running"

      if (stateRef.current.gameOver) return;

      setState((prevState) => updateGameState(prevState));

      directionChangedRef.current = false;
    }, 200);

    return () => clearInterval(interval);
  }, [running]);

  const handleRestart = () => {
    setState(initSnakeGame(rows, cols));
    setState(initSnakeGame(rows, cols));
    setRunning(false);
    shell.setUiState("PLAYING");
  };

  const { serverSaveData, fetchSaves, saveToSlot, loadFromSlot } =
    useGameSave("snake");

  const onConfirmSave = async (slotIndex) => {
    const preview = `Score: ${state.score}`;
    const isCompleted = state.gameOver === true;
    const success = await saveToSlot(
      slotIndex,
      state,
      preview,
      isCompleted,
      rows,
      cols,
    );
    if (success) shell.setUiState("MENU");
  };

  const onConfirmLoad = (slotIndex) => {
    loadFromSlot(slotIndex, (data) => {
      setState(data);
      shell.setUiState("PLAYING");
    });
  };

  const MENU_ROWS = 3;
  const MENU_COLS = 8;

  const shell = useGameShell({
    rows: MENU_ROWS,
    cols: MENU_COLS,
    onRestart: handleRestart,
    onExit: () => navigate("/game"),
    onEnterSave: fetchSaves,
    onConfirmSave,
    onEnterLoad: fetchSaves,
    onConfirmLoad,
    onHint: () =>
      setState((prev) => ({ ...prev, showControls: !prev.showControls })),
    START_MENU_OPTIONS,
    MENU_OPTIONS,
  });

  const controllerAction = (action) => {
    if (shell.processShellAction(action)) return;

    if (action === "BACK" && shell.uiState === "PLAYING") {
      shell.setUiState("MENU");
      shell.setMenuCursor(0);
      return;
    }

    if (shell.uiState === "PLAYING") {
      if (!running && ["UP", "DOWN", "LEFT", "RIGHT"].includes(action)) {
        setRunning(true);
      }

      if (directionChangedRef.current) return;

      setState((prevState) => {
        const newState = snakeControllerAction(prevState, action);
        if (newState.direction !== prevState.direction) {
          directionChangedRef.current = true;
        }
        return newState;
      });
      setError(null);
    }
  };

  useGameController(controllerAction);

  const gridData = {};
  if (shell.uiState === "PLAYING") {
    // Add snake to grid
    state.snake.forEach((segment, index) => {
      gridData[`${segment.row}-${segment.col}`] = {
        type: "snake",
        isHead: index === 0,
      };
    });
    // Add food to grid
    if (state.food) {
      gridData[`${state.food.row}-${state.food.col}`] = { type: "food" };
    }
  }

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
    }

    return null;
  };

  // Calculate cursor for MatrixBoard
  // Note: Snake doesn't really use a "cursor" in the traditional sense, but we need one for Menu/Slot.
  const activeCursor = shell.activeCursor || { row: -1, col: -1 };

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center gap-2 mb-8 w-full max-w-4xl">
        <div className="flex justify-between items-start w-full">
          <div className="flex flex-col items-start gap-1">
            <h1 className="text-4xl font-black tracking-tight mb-2 bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Snake Game
            </h1>
            <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50"></span>
              {shell.uiState === "PLAYING" &&
              !state.direction &&
              !state.gameOver ? (
                <span>Press any arrow key to start</span>
              ) : (
                <span>Eat apples to grow!</span>
              )}
            </div>
          </div>

          <ReviewStats
            gameId="snake"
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
        gameId="snake"
        title="Snake Controls"
      />

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <div className="flex flex-col gap-8">
          {/* Board */}

          <MatrixBoard
            rows={shell.uiState === "PLAYING" ? rows : MENU_ROWS}
            cols={shell.uiState === "PLAYING" ? cols : MENU_COLS}
            cursorPosition={activeCursor}
            gridData={gridData}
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

        {/* Control Panel */}
        {state.gameOver ? (
          <GameOverCard
            title="Game Over"
            description={`You hit a wall or yourself! Final Score: ${state.score}`}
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
