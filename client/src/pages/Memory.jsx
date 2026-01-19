import { MatrixBoard } from "../components/game/MatrixBoard";
import Reviews from "@/components/Reviews";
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

export default function Memory() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rows = parseInt(searchParams.get("rows") || "4");
  const cols = parseInt(searchParams.get("cols") || "8");

  const [uiState, setUiState] = useState("START_SCREEN");
  const [menuCursor, setMenuCursor] = useState(0);
  const [slotCursor, setSlotCursor] = useState(0);
  const [serverSaveData, setServerSaveData] = useState({ slots: {} });
  const [isReviewing, setIsReviewing] = useState(false);

  const [state, setState] = useState(() => initMemoryGame(rows, cols));
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  useEffect(() => {
    setState(initMemoryGame(rows, cols));
    setRunning(false);
    setUiState("START_SCREEN");
  }, [rows, cols]);

  const handleRestart = () => {
    setState(initMemoryGame(rows, cols));
    setRunning(false);
    setUiState("PLAYING");
  };

  const handleExit = () => {
    navigate("/game");
  };

  const fetchSaves = async () => {
    try {
      // Use unique key based on board size
      const gameKey = `memory${rows}x${cols}`;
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
      preview: `Time: ${state.timeLeft}s | Score: ${state.score}`,
    };

    const newData = { ...serverSaveData, slots: newSlots };
    // Unique key based on dimension
    const gameKey = `memory${rows}x${cols}`;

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
      // Don't auto-run; let user press enter or resume
      setRunning(false);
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
        // Toggle help dialog
        gameControllerAction("HINT");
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
      const hasStarted = state.revealedPieces > 0 || state.score > 0;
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

  const gameControllerAction = (action) => {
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
          toast.success(`Whoo! All pairs found! Score: ${newState.score || 0}`);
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

        return newState;
      });
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Keyboard/gamepad handler using shared hook
  const { handleAction } = useGameController((action) => {
    // Disable game controls if writing a review
    if (isReviewing) return;

    if (action === "HINT") {
      gameControllerAction("HINT");
      return;
    }
    if (uiState === "MENU" || uiState === "START_SCREEN") {
      handleMenuAction(action);
      return;
    }
    if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      handleSlotAction(action);
      return;
    }

    if (action === "BACK") {
      if (uiState === "PLAYING") {
        setUiState("MENU");
        setRunning(false); // Pause timer when entering menu
        setMenuCursor(0);
        return;
      }
    }

    if (uiState !== "PLAYING") return;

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

    gameControllerAction(action);
  });

  // Timer effect
  useEffect(() => {
    if (running && uiState === "PLAYING") {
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
  }, [running, uiState]);

  // Reset start/submitted when new game initialized
  useEffect(() => {
    if (!running && state.timeLeft === 60) {
      submittedRef.current = false;
      startRef.current = null;
    }
  }, [state.timeLeft, running]);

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

  const options =
    uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
  const activeCursor =
    uiState === "MENU" || uiState === "START_SCREEN"
      ? getMenuPosition(menuCursor, rows, cols, options)
      : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT"
        ? getSlotPosition(slotCursor)
        : state.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center gap-2">
        <h1 className="text-3xl font-bold">Memory Game</h1>
        <div className="text-sm text-slate-500">Find all matching pairs!</div>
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
                <Reviews
                  gameId="memory"
                  onWritingStateChange={setIsReviewing}
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Dialog
        open={state.showControls}
        onOpenChange={(open) => {
          if (!open) gameControllerAction("HINT");
        }}
      >
        <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl">
          <DialogHeader className="items-center space-y-6 pb-4">
            <DialogTitle className="text-3xl font-semibold text-primary tracking-widest uppercase drop-shadow-sm">
              Memory Controls
            </DialogTitle>
            <div className="w-full">
              <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
                {gameControls["memory"]?.map((control, index) => (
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

      <div className="flex flex-col md:flex-row gap-12 items-center grow">
        <div className="flex flex-col gap-8">
          {/* The Board */}

          <MatrixBoard
            rows={state.rows}
            cols={state.cols}
            cursorPosition={activeCursor}
            gridData={state.gridData}
            renderCell={renderCell}
          />

          {/* Info Card - Only visible in non-PLAYING states */}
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
            onExit={handleExit}
          />
        ) : (
          <MoveEnterControlPanel
            onAction={(action) => {
              if (uiState === "MENU" || uiState === "START_SCREEN") {
                handleMenuAction(action);
                return;
              }
              if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
                handleSlotAction(action);
                return;
              }

              if (action === "BACK") {
                if (uiState === "PLAYING") {
                  setUiState("MENU");
                  setRunning(false);
                  setMenuCursor(0);
                  return;
                }
                setState(initMemoryGame(rows, cols));
                setRunning(false);
                return;
              }

              // Game Logic
              if (uiState !== "PLAYING") return;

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

              gameControllerAction(action);
            }}
          />
        )}
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Score: {state.score || 0}
        <div>Time: {state.timeLeft ?? 0}s</div>
        <div>
          Matches Found: {(state.matchedPieces || 0) / 2} /{" "}
          {(state.rows * state.cols) / 2}
        </div>
      </div>
    </div>
  );
}
