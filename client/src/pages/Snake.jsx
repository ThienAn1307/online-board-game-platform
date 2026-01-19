import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import Reviews from "@/components/Reviews";
import { MatrixBoard } from "../components/game/MatrixBoard";
import { GameOverCard } from "@/components/game/GameOverCard";
import MoveEnterControlPanel from "../components/game/MoveEnterControlPanel";
import {
  initSnakeGame,
  updateGameState,
  snakeControllerAction,
} from "../lib/games/snake";
import { useGameController } from "../hooks/useGameController";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { gameControls } from "@/lib/games/game-menu";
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
import { saveGame, loadGame } from "@/lib/gameService";

export default function Snake() {
  const navigate = useNavigate();
  const rows = 15;
  const cols = 15;

  const [uiState, setUiState] = useState("START_SCREEN");
  const [menuCursor, setMenuCursor] = useState(0);
  const [slotCursor, setSlotCursor] = useState(0);
  const [serverSaveData, setServerSaveData] = useState({ slots: {} });
  const [isReviewing, setIsReviewing] = useState(false);

  const [state, setState] = useState(() => initSnakeGame(rows, cols));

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
  }, [state.gameOver]);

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
  }, [state.gameOver]);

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
      if (uiState !== "PLAYING") return;

      if (stateRef.current.gameOver) return;

      setState((prevState) => updateGameState(prevState));

      directionChangedRef.current = false;
    }, 200);

    return () => clearInterval(interval);
  }, [uiState]);

  const handleRestart = () => {
    setState(initSnakeGame(rows, cols));
    directionChangedRef.current = false;
    setUiState("PLAYING");
  };

  const handleExit = () => {
    navigate("/game");
  };

  const fetchSaves = async () => {
    try {
      const gameKey = "snake";
      const data = await loadGame(gameKey);
      if (data && data.state_data && data.state_data.slots) {
        setServerSaveData(data.state_data);
      } else {
        setServerSaveData({ slots: {} });
      }
    } catch (err) {
      console.error("Failed to fetch saves", err);
      setServerSaveData({ slots: {} });
    }
  };

  const handleSaveToSlot = async (slotIndex) => {
    const newSlots = { ...serverSaveData.slots };
    newSlots[slotIndex] = {
      ...state,
      timestamp: new Date().toISOString(),
      preview: `Score: ${state.score}`,
    };

    const newData = { ...serverSaveData, slots: newSlots };
    const gameKey = "snake";

    try {
      await saveGame(gameKey, newData);
      setServerSaveData(newData);
      toast.success(`Game saved to Slot ${slotIndex + 1}`);
      setUiState("MENU");
    } catch (err) {
      toast.error("Failed to save game");
    }
  };

  const handleLoadFromSlot = (slotIndex) => {
    const slotData = serverSaveData.slots[slotIndex];
    if (slotData) {
      setState(slotData);
      toast.success(`Loaded Game from Slot ${slotIndex + 1}`);
      setUiState("PLAYING");
    } else {
      toast.error("Slot is empty!");
    }
  };

  const handleMenuAction = async (action) => {
    const currentOptions =
      uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;

    if (action === "LEFT") {
      setMenuCursor((prev) =>
        prev > 0 ? prev - 1 : currentOptions.length - 1,
      );
    } else if (action === "RIGHT") {
      setMenuCursor((prev) =>
        prev < currentOptions.length - 1 ? prev + 1 : 0,
      );
    } else if (action === "ENTER") {
      const selected = currentOptions[menuCursor];

      if (selected.action === "START") handleRestart();
      else if (selected.action === "RESUME") setUiState("PLAYING");
      else if (selected.action === "EXIT") handleExit();
      else if (selected.action === "HELP") {
        setState((prev) => ({ ...prev, showControls: true }));
      } else if (selected.action === "SAVE") {
        await fetchSaves();
        setUiState("SAVE_SELECT");
        setSlotCursor(0);
      } else if (selected.action === "LOAD") {
        await fetchSaves();
        setUiState("LOAD_SELECT");
        setSlotCursor(0);
      }
    } else if (action === "BACK") {
      if (uiState === "MENU") setUiState("PLAYING");
      if (uiState === "START_SCREEN") handleExit();
    }
  };

  const handleSlotAction = (action) => {
    if (action === "BACK") {
      const hasStarted = state.direction || state.score > 0;
      setUiState(hasStarted ? "MENU" : "START_SCREEN");
      return;
    }

    if (action === "UP") {
      setSlotCursor((prev) => (prev - 3 >= 0 ? prev - 3 : prev));
    } else if (action === "DOWN") {
      setSlotCursor((prev) => (prev + 3 < 9 ? prev + 3 : prev));
    } else if (action === "LEFT") {
      setSlotCursor((prev) => (prev % 3 !== 0 ? prev - 1 : prev));
    } else if (action === "RIGHT") {
      setSlotCursor((prev) => ((prev + 1) % 3 !== 0 ? prev + 1 : prev));
    } else if (action === "ENTER") {
      if (uiState === "SAVE_SELECT") {
        handleSaveToSlot(slotCursor);
      } else if (uiState === "LOAD_SELECT") {
        handleLoadFromSlot(slotCursor);
      }
    }
  };

  const handleGameAction = (action) => {
    if (action === "BACK") {
      setUiState("MENU");
      setMenuCursor(0);
      return;
    }

    if (uiState !== "PLAYING") return;

    if (directionChangedRef.current) return;

    setState((prevState) => {
      const newState = snakeControllerAction(prevState, action);
      if (newState.direction !== prevState.direction) {
        directionChangedRef.current = true;
      }
      return newState;
    });
  };

  const controllerAction = (action) => {
    // Disable game controls if writing a review
    if (isReviewing) return;

    if (action === "HINT") {
      setState((prev) => ({ ...prev, showControls: !prev.showControls }));
      return;
    }

    if (uiState === "MENU" || uiState === "START_SCREEN") {
      handleMenuAction(action);
    } else if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      handleSlotAction(action);
    } else {
      handleGameAction(action);
    }
  };

  useGameController(controllerAction);

  const gridData = {};
  if (uiState === "PLAYING") {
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
    if (uiState === "MENU" || uiState === "START_SCREEN") {
      const options =
        uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
      const menuCell = { data: null, row, col };

      const menuNode = MatrixMenuCell({
        cell: menuCell,
        rows,
        cols,
        menuCursor,
        options,
      });
      if (menuNode) return menuNode;
    }

    if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      const slotCell = { data: null, row, col };
      const slotNode = MatrixSlotCell({
        cell: slotCell,
        slotCursor,
        serverSaveData,
      });
      if (slotNode) return slotNode;
      return null;
    }

    if (uiState === "PLAYING") {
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

  const options =
    uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
  const activeCursor =
    uiState === "MENU" || uiState === "START_SCREEN"
      ? getMenuPosition(menuCursor, rows, cols, options)
      : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT"
        ? getSlotPosition(slotCursor)
        : { row: -1, col: -1 };

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center gap-2">
        <h1 className="text-3xl font-bold">Snake Game</h1>
        {uiState === "PLAYING" && (
          <div className="h-8 flex items-center justify-center">
            {!state.direction && !state.gameOver && (
              <div className="text-gray-500 text-sm">
                Press any arrow key to start
              </div>
            )}
          </div>
        )}
        <div className="mt-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Reviews
              </Button>
            </DialogTrigger>
            <DialogContent className="p-0 bg-transparent border-none shadow-none w-auto max-w-[90vw] md:max-w-5xl">
              <DialogTitle className="hidden">Reviews</DialogTitle>
              <div className="w-full">
                <Reviews gameId="snake" onWritingStateChange={setIsReviewing} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
        {uiState !== "PLAYING" && (
          <div className="text-xs font-bold text-primary animate-pulse mt-2">
            {uiState === "START_SCREEN"
              ? "START MENU"
              : uiState === "MENU"
                ? "PAUSE MENU"
                : uiState === "SAVE_SELECT"
                  ? "SELECT SLOT TO SAVE"
                  : "SELECT SLOT TO LOAD"}
          </div>
        )}
      </div>

      <Dialog
        open={state.showControls}
        onOpenChange={(open) => {
          if (!open) controllerAction("HINT");
        }}
      >
        <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl">
          <DialogHeader className="items-center space-y-6 pb-4">
            <DialogTitle className="text-3xl font-semibold text-primary tracking-widest uppercase drop-shadow-sm">
              Snake Controls
            </DialogTitle>
            <div className="w-full">
              <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
                {gameControls["snake"]?.map((control, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-3 text-lg font-normal text-foreground/80 bg-secondary/20 p-3 rounded-lg border border-border/50"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                      {index + 1}
                    </span>
                    <span>{control}</span>
                  </li>
                ))}
              </ul>
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <div className="flex flex-col gap-8">
          {/* Board */}

          <MatrixBoard
            rows={rows}
            cols={cols}
            gridData={gridData}
            renderCell={renderCell}
            cursorPosition={activeCursor}
            showLines={uiState === "PLAYING"}
            density="high"
          />

          {/* Info Card */}
          <GameInfoCard
            visible={uiState !== "PLAYING"}
            title={
              uiState === "MENU" || uiState === "START_SCREEN"
                ? options[menuCursor]?.label
                : uiState === "SAVE_SELECT"
                  ? `Save to Slot ${slotCursor + 1}`
                  : uiState === "LOAD_SELECT"
                    ? `Load from Slot ${slotCursor + 1}`
                    : "Game Menu"
            }
            description={
              uiState === "MENU" || uiState === "START_SCREEN" ? (
                "Select an option using basic controls."
              ) : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT" ? (
                serverSaveData.slots[slotCursor] ? (
                  <>
                    <div className="font-semibold">
                      {new Date(
                        serverSaveData.slots[slotCursor].timestamp,
                      ).toLocaleTimeString()}
                    </div>
                    <div className="text-sm mt-1">
                      {serverSaveData.slots[slotCursor].preview}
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
            onExit={handleExit}
          />
        ) : (
          <MoveEnterControlPanel onAction={controllerAction} />
        )}
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Score: {state.score}
      </div>
    </div>
  );
}
