import { MatrixBoard } from "../components/game/MatrixBoard";
import Reviews from "@/components/Reviews";
import { GameOverCard } from "@/components/game/GameOverCard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import { useGameController } from "@/hooks/useGameController";
import { gomokuControllerAction } from "@/lib/games/gomoku";
import { X, Circle } from "lucide-react";
import { toast, Toaster } from "sonner";
import { saveGame, loadGame } from "@/lib/gameService";
import { useSearchParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import { GameInfoCard } from "@/components/game/GameInfoCard";
import { cn } from "@/lib/utils";
import { gameControls } from "@/lib/games/game-menu";
import { useNavigate } from "react-router-dom";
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

export default function Gomoku() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const winCondition = parseInt(searchParams.get("k") || "5");

  const [uiState, setUiState] = useState("START_SCREEN");
  const [menuCursor, setMenuCursor] = useState(0);
  const [slotCursor, setSlotCursor] = useState(0);
  const [serverSaveData, setServerSaveData] = useState({ slots: {} });
  const [isReviewing, setIsReviewing] = useState(false);

  const [gameState, setGameState] = useState({
    cursor: { row: 0, col: 0 },
    gridData: {},
    currentPlayer: "X",
    winner: null,
    rows: 10,
    cols: 10,
    winCondition,
    showControls: false,
  });

  const [error, setError] = useState(null);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  useEffect(() => {
    // Submit result once when there is a winner
    if (!submittedRef.current && gameState.winner) {
      submittedRef.current = true;
      try {
        // If player is 'X' treat as win (score 1), else 0
        const score = gameState.winner === "X" ? 1 : 0;
        const elapsed = startRef.current
          ? Math.round((Date.now() - startRef.current) / 1000)
          : 0;
        submitScore("gomoku", score, { time_elapsed: elapsed }).catch(() => {});
      } catch (e) {
        console.error(e);
      }
    }
  }, [gameState.winner]);

  const fetchSaves = async () => {
    try {
      const gameKey = `gomoku${winCondition}`;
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
      ...gameState,
      timestamp: new Date().toISOString(),
      preview: `${gameState.currentPlayer}'s turn`,
    };

    const newData = { ...serverSaveData, slots: newSlots };
    const gameKey = `gomoku${winCondition}`;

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
      setGameState(slotData);
      toast.success(`Loaded Game from Slot ${slotIndex + 1}`);
      setUiState("PLAYING");
    } else {
      toast.error("Slot is empty!");
    }
  };

  const handleRestart = () => {
    setGameState({
      cursor: { row: 0, col: 0 },
      gridData: {},
      currentPlayer: "X",
      winner: null,
      rows: 10,
      cols: 10,
      winCondition,
      showControls: false,
    });
    setUiState("PLAYING");
  };

  const handleExit = () => {
    navigate("/game");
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
        setGameState((prev) => ({ ...prev, showControls: true }));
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
      const hasStarted = Object.keys(gameState.gridData).length > 0;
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

  const controllerAction = (action) => {
    // mark start time on first player action
    if (!startRef.current) startRef.current = Date.now();
    try {
      // Disable game controls if writing a review
      if (isReviewing) return;

      if (action === "HINT") {
        setGameState((prev) => ({ ...prev, showControls: !prev.showControls }));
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

      if (action === "BACK" && uiState === "PLAYING") {
        setUiState("MENU");
        setMenuCursor(0);
        return;
      }

      if (uiState === "PLAYING") {
        const newState = gomokuControllerAction(gameState, action);
        setGameState(newState);
        setError(null);
      }
    } catch (error) {
      setError(error.message);
      toast.error(error.message);
    }
  };

  useGameController(controllerAction);

  const gameControlKey = `gomoku${gameState.winCondition}`;

  const renderCell = (cell) => {
    if (uiState === "MENU" || uiState === "START_SCREEN") {
      const options =
        uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
      const menuNode = MatrixMenuCell({
        cell,
        rows: gameState.rows,
        cols: gameState.cols,
        menuCursor,
        options,
      });
      if (menuNode) return menuNode;
    }

    if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      const slotNode = MatrixSlotCell({
        cell,
        slotCursor,
        serverSaveData,
      });
      if (slotNode) return slotNode;
      return null;
    }
    if ((uiState === "PLAYING" || uiState === "MENU") && cell.data) {
      return (
        <div className="w-full h-full flex items-center justify-center">
          {cell.data == "X" ? (
            <X className="w-4 h-4 text-blue-500" />
          ) : (
            <Circle className="w-4 h-4 text-red-500" />
          )}
        </div>
      );
    }

    return null;
  };

  // Calculate cursor for MatrixBoard

  const options =
    uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
  const activeCursor =
    uiState === "MENU" || uiState === "START_SCREEN"
      ? getMenuPosition(menuCursor, gameState.rows, gameState.cols, options)
      : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT"
        ? getSlotPosition(slotCursor)
        : gameState.cursor;

  return (
    <div className="min-h-screen w-full flex flex-col items-center space-y-8 py-8 bg-background">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-2">Gomoku</h1>
        <div className="text-sm text-slate-500">
          Make {gameState.winCondition} in a row to win!
        </div>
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
                  gameId={`gomoku${winCondition}`}
                  onWritingStateChange={setIsReviewing}
                />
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
        open={gameState.showControls}
        onOpenChange={(open) => {
          if (!open) controllerAction("HINT");
        }}
      >
        <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl">
          <DialogHeader className="items-center space-y-6 pb-4">
            <DialogTitle className="text-3xl font-semibold text-primary tracking-widest uppercase drop-shadow-sm">
              Gomoku Controls
            </DialogTitle>
            <div className="w-full">
              <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
                {gameControls[gameControlKey]?.map((control, index) => (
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
          {/* The Board */}

          <MatrixBoard
            rows={gameState.rows}
            cols={gameState.cols}
            cursorPosition={activeCursor}
            gridData={gameState.gridData}
            renderCell={renderCell}
            showLines={uiState === "PLAYING"}
            density="high"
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
        {gameState.winner ? (
          <GameOverCard
            title="Winner!"
            description={`Player ${gameState.winner} has won the game!`}
            onRestart={handleRestart}
            onExit={handleExit}
          />
        ) : (
          <MoveEnterControlPanel onAction={controllerAction} />
        )}
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Cursor: {gameState.cursor.row}, {gameState.cursor.col}
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Player: {gameState.currentPlayer}
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Winner: {gameState.winner || "None"}
      </div>
    </div>
  );
}
