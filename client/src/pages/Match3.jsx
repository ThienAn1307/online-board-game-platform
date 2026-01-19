import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import Reviews from "@/components/Reviews";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { gameControls } from "@/lib/games/game-menu";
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

export default function Match3() {
  const navigate = useNavigate();
  const rows = 8;
  const cols = 8;

  const [uiState, setUiState] = useState("START_SCREEN");
  const [menuCursor, setMenuCursor] = useState(0);
  const [slotCursor, setSlotCursor] = useState(0);
  const [serverSaveData, setServerSaveData] = useState({ slots: {} });

  const [state, setState] = useState(() => initMatch3Game());
  const [running, setRunning] = useState(false);
  const submittedRef = useRef(false);
  const startRef = useRef(null);
  const [showControls, setShowControls] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);

  const handleExit = () => {
    navigate("/game");
  };

  const handleRestart = () => {
    const newGame = initMatch3Game();
    setState(newGame);
    setRunning(true);
    setUiState("PLAYING");
  };

  const fetchSaves = async () => {
    try {
      const gameKey = "match3";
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
    const gameKey = "match3";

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
      setRunning(false);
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
        setShowControls(true);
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
      setUiState("MENU"); // Safe default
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
      if (uiState === "PLAYING") {
        setUiState("MENU");
        setRunning(false);
        setMenuCursor(0);
        return;
      }
      const newGame = initMatch3Game();
      setState(newGame);
      setRunning(false); // Init game không chạy ngay lập tức
      return newGame;
    }

    if (!running) {
      if (action === "ENTER") {
        if (state.timeLeft && state.timeLeft > 0) {
          setRunning(true);
          if (!startRef.current) startRef.current = Date.now();
        }
      }
      return state;
    }

    if ((state.timeLeft || 0) <= 0) return state;
    const newState = match3ControllerAction(state, action);
    setState(newState);
  };

  const controllerAction = (action) => {
    // Disable game controls if writing a review
    if (isReviewing) return;

    if (action === "HINT") {
      setShowControls((prev) => !prev);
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

    handleGameAction(action);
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
  }, [running, uiState]);

  // Reset start/submitted when new game initialized
  useEffect(() => {
    // If timeLeft equals initial value (60) and not running, treat as reset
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
        rows: state.rows,
        cols: state.cols,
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

      const isSelected =
        state.selectedCell?.row === row && state.selectedCell?.col === col;

      return (
        <div
          className={`w-full h-full rounded-lg transition-all cursor-pointer ${
            isSelected ? "ring-2 ring-yellow-400 scale-125 shadow-lg" : ""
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

  const options =
    uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
  const activeCursor =
    uiState === "MENU" || uiState === "START_SCREEN"
      ? getMenuPosition(menuCursor, state.rows, state.cols, options)
      : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT"
        ? getSlotPosition(slotCursor)
        : state.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-2">Match 3 Game</h1>
        <div className="text-sm text-slate-500">
          {!running ? (
            state.timeLeft && state.timeLeft > 0 ? (
              <span>Nhấn Enter để bắt đầu</span>
            ) : (
              <span>Nhấn Back/Space để chơi lại</span>
            )
          ) : (
            <span>
              Sử dụng các phím mũi tên để di chuyển, Enter để chọn/hoán đổi
            </span>
          )}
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
                  gameId="match3"
                  onWritingStateChange={setIsReviewing}
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Dialog open={showControls} onOpenChange={setShowControls}>
        <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl">
          <DialogHeader className="items-center space-y-6 pb-4">
            <DialogTitle className="text-3xl font-semibold text-primary tracking-widest uppercase drop-shadow-sm">
              Match 3 Controls
            </DialogTitle>
            <div className="w-full">
              <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
                {gameControls["match3"]?.map((control, index) => (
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
          <MatrixBoard
            rows={state.rows}
            cols={state.cols}
            cursorPosition={activeCursor}
            gridData={state.gridData}
            renderCell={renderCell}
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

        {state.timeLeft === 0 ? (
          <GameOverCard
            title="Time's Up!"
            description={`Score: ${state.score || 0}`}
            onRestart={handleRestart}
            onExit={handleExit}
          />
        ) : (
          <MoveEnterControlPanel onAction={controllerAction} />
        )}
      </div>

      <Toaster position="top-center" richColors />
      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Score: {state.score || 0}
        <div>Time: {state.timeLeft ?? 0}s</div>
        <div>
          Current Cursor: {state.cursor.row}, {state.cursor.col}
        </div>
        {state.selectedCell && (
          <div className="mt-1">
            Selected: {state.selectedCell.row}, {state.selectedCell.col}
          </div>
        )}
      </div>
    </div>
  );
}
