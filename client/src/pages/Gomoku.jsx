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
  const [uiState, setUiState] = useState("PLAYING"); // PLAYING, MENU, SAVE, LOAD
  const [menuCursor, setMenuCursor] = useState(0);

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

  /* -------------------------------------------------------------------------- */
  /*                                  HANDLERS                                  */
  /* -------------------------------------------------------------------------- */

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

  const handleMenuAction = (action) => {
    if (action === "UP") {
      setMenuCursor((prev) => (prev > 0 ? prev - 1 : MENU_OPTIONS.length - 1));
    } else if (action === "DOWN") {
      setMenuCursor((prev) => (prev < MENU_OPTIONS.length - 1 ? prev + 1 : 0));
    } else if (action === "ENTER") {
      const selected = MENU_OPTIONS[menuCursor];
      if (selected.action === "RESUME") setUiState("PLAYING");
      else if (selected.action === "EXIT") handleExit();
      else if (selected.action === "SAVE")
        toast.info("Save feature coming soon"); // Placeholder
      else if (selected.action === "LOAD")
        toast.info("Load feature coming soon"); // Placeholder
    } else if (action === "BACK") {
      setUiState("PLAYING");
    }
  };

  const controllerAction = (action) => {
    try {
      if (uiState === "MENU") {
        handleMenuAction(action);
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
    // 1. Render Menu Items if in MENU state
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

    // 2. Render Game Pieces (Standard Gomoku)
    // Only show game pieces if NOT in menu, OR if we want them visible under menu?
    // Let's hide them in menu for clarity as requested ("pieces fade out")
    // Or we can just render them partially?
    // Code below hides them in MENU state because we return null if no menu item found.
    // Wait, we should probably show the board state dimmed?
    // Use opacity in parent if possible?

    // For now, let's just render the game piece if not overridden by menu?
    // But menu nodes define specific spots.
    // If a game piece is at (4,4) and menu is at (4,4), they conflict.
    // Let's assume Menu > Game.

    if (cell.data) {
      // If we are in MENU, maybe dim the pieces?
      const opacity = uiState === "MENU" ? "opacity-20" : "opacity-100";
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
  // If MENU, cursor is the menu item position.
  // If PLAYING, cursor is gameState.cursor.
  const activeCursor =
    uiState === "MENU" ? getMenuPosition(menuCursor) : gameState.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Gomoku</h1>
        <div className="text-sm text-slate-500">
          Make {gameState.winCondition} in a row to win!
        </div>
        {uiState === "MENU" && (
          <div className="text-xs font-bold text-primary animate-pulse mt-2">
            MENU MODE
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
