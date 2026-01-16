import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState } from "react";
import { gomokuControllerAction } from "@/lib/games/gomoku";
import { X, Circle, Play, Save, FolderOpen, LogOut } from "lucide-react";
import { toast, Toaster } from "sonner";
import { saveGame, loadGame } from "@/lib/gameService";
import { useSearchParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { gameControls } from "@/lib/games/game-menu";
import { GameOverDialog } from "@/components/game/GameOverDialog";
import { useNavigate } from "react-router-dom";

export default function Gomoku() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const winCondition = parseInt(searchParams.get("k") || "5");

  /* -------------------------------------------------------------------------- */
  /*                                    STATE                                   */
  /* -------------------------------------------------------------------------- */
  const [uiState, setUiState] = useState("PLAYING"); // PLAYING, MENU, SAVE_SELECT, LOAD_SELECT
  const [menuCursor, setMenuCursor] = useState(0);
  const [slotCursor, setSlotCursor] = useState(0);
  const [serverSaveData, setServerSaveData] = useState({ slots: {} });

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

  /* -------------------------------------------------------------------------- */
  /*                                MENU CONFIG                                 */
  /* -------------------------------------------------------------------------- */
  const MENU_OPTIONS = [
    { label: "Resume", action: "RESUME", icon: Play },
    { label: "Save Game", action: "SAVE", icon: Save },
    { label: "Load Game", action: "LOAD", icon: FolderOpen },
    { label: "Exit", action: "EXIT", icon: LogOut },
  ];

  const getMenuPosition = (index) => {
    // Center vertically with spacing
    const startRow =
      Math.floor((gameState.rows - MENU_OPTIONS.length * 2) / 2) + 1;
    return { row: startRow + index * 2, col: Math.floor(gameState.cols / 2) };
  };

  // 3x3 Grid of slots
  const getSlotPosition = (index) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    // Map to board coordinates (spaced out) e.g., (1,1), (1,4), (1,7)...
    return { row: 1 + row * 3, col: 1 + col * 3 };
  };

  /* -------------------------------------------------------------------------- */
  /*                                  HANDLERS                                  */
  /* -------------------------------------------------------------------------- */

  const fetchSaves = async () => {
    try {
      const data = await loadGame("gomoku");
      if (data && data.state_data && data.state_data.slots) {
        setServerSaveData(data.state_data);
      } else {
        // Initialize if empty
        setServerSaveData({ slots: {} });
      }
    } catch (err) {
      console.error("Failed to fetch saves", err);
      // Fallback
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

    try {
      await saveGame("gomoku", newData);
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
    if (action === "UP") {
      setMenuCursor((prev) => (prev > 0 ? prev - 1 : MENU_OPTIONS.length - 1));
    } else if (action === "DOWN") {
      setMenuCursor((prev) => (prev < MENU_OPTIONS.length - 1 ? prev + 1 : 0));
    } else if (action === "ENTER") {
      const selected = MENU_OPTIONS[menuCursor];
      if (selected.action === "RESUME") setUiState("PLAYING");
      else if (selected.action === "EXIT") handleExit();
      else if (selected.action === "SAVE") {
        await fetchSaves();
        setUiState("SAVE_SELECT");
        setSlotCursor(0);
      } else if (selected.action === "LOAD") {
        await fetchSaves();
        setUiState("LOAD_SELECT");
        setSlotCursor(0);
      }
    } else if (action === "BACK") {
      setUiState("PLAYING");
    }
  };

  const handleSlotAction = (action) => {
    if (action === "BACK") {
      setUiState("MENU");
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
    try {
      if (uiState === "MENU") {
        handleMenuAction(action);
        return;
      }

      if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
        handleSlotAction(action);
        return;
      }

      // Global toggle for menu (BACK button in PLAYING mode)
      if (action === "BACK" && uiState === "PLAYING") {
        setUiState("MENU");
        setMenuCursor(0);
        return;
      }

      // Game Logic (Only when PLAYING)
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

  const gameControlKey = `gomoku${gameState.winCondition}`;

  /* -------------------------------------------------------------------------- */
  /*                                  RENDERING                                 */
  /* -------------------------------------------------------------------------- */

  const renderCell = (cell) => {
    // 1. Render Menu Items
    if (uiState === "MENU") {
      const menuIndex = MENU_OPTIONS.findIndex((_, idx) => {
        const pos = getMenuPosition(idx);
        return pos.row === cell.row && pos.col === cell.col;
      });

      if (menuIndex !== -1) {
        const option = MENU_OPTIONS[menuIndex];
        const isSelected = menuCursor === menuIndex;
        const Icon = option.icon;

        return (
          <div
            className={`flex items-center justify-center transition-all duration-300 ${
              isSelected
                ? "scale-150 text-primary"
                : "text-slate-400 opacity-50"
            }`}
          >
            <Icon size={24} />
            {isSelected && (
              <span className="absolute left-full ml-2 whitespace-nowrap bg-background border px-2 py-1 rounded shadow-lg text-xs font-bold z-50">
                {option.label}
              </span>
            )}
          </div>
        );
      }
      return null;
    }

    // 2. Render Slot Items
    if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      const slotIndex = Array.from({ length: 9 }).findIndex((_, idx) => {
        const pos = getSlotPosition(idx);
        return pos.row === cell.row && pos.col === cell.col;
      });

      if (slotIndex !== -1) {
        const isSelected = slotCursor === slotIndex;
        const slotData = serverSaveData.slots[slotIndex];
        const isEmpty = !slotData;

        return (
          <div
            className={`flex flex-col items-center justify-center transition-all duration-300 ${
              isSelected
                ? "scale-[2.0] z-20 bg-background/80 rounded-lg shadow-xl border border-primary p-1"
                : "opacity-60 grayscale"
            }`}
          >
            {isEmpty ? (
              <FolderOpen
                size={16}
                className={isSelected ? "text-primary" : "text-slate-400"}
              />
            ) : (
              <Save size={16} className="text-blue-500" />
            )}

            {isSelected && (
              <div className="absolute top-full mt-2 bg-popover text-popover-foreground text-[10px] p-2 rounded w-32 border z-50 pointer-events-none">
                <div className="font-bold">Slot {slotIndex + 1}</div>
                <div>
                  {isEmpty
                    ? "Empty"
                    : new Date(slotData.timestamp).toLocaleTimeString()}
                </div>
                {!isEmpty && <div>{slotData.preview}</div>}
              </div>
            )}
          </div>
        );
      }
      // Hide pieces in slot mode
      return null;
    }

    // 3. Render Game Pieces
    if (cell.data) {
      const opacity = uiState !== "PLAYING" ? "opacity-20" : "opacity-100";
      return (
        <div
          className={`w-full h-full flex items-center justify-center ${opacity}`}
        >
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
  const activeCursor =
    uiState === "MENU"
      ? getMenuPosition(menuCursor)
      : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT"
      ? getSlotPosition(slotCursor)
      : gameState.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Gomoku</h1>
        <div className="text-sm text-slate-500">
          Make {gameState.winCondition} in a row to win!
        </div>
        {uiState !== "PLAYING" && (
          <div className="text-xs font-bold text-primary animate-pulse mt-2">
            {uiState === "MENU"
              ? "MENU MODE"
              : uiState === "SAVE_SELECT"
              ? "SELECT SLOT TO SAVE"
              : "SELECT SLOT TO LOAD"}
          </div>
        )}
      </div>

      <GameOverDialog
        open={!!gameState.winner}
        title="Winner!"
        description={`Player ${gameState.winner} has won the game!`}
        onRestart={handleRestart}
        onExit={handleExit}
      />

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
        {/* The Board */}
        <MatrixBoard
          rows={gameState.rows}
          cols={gameState.cols}
          cursorPosition={activeCursor}
          gridData={gameState.gridData}
          renderCell={renderCell}
          showLines={uiState === "PLAYING"} // Hide lines in MENU mode for cleaner look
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
