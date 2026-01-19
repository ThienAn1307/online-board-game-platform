import { ControlPanel } from "@/components/game/ControlPanel";
import { MatrixBoard } from "@/components/game/MatrixBoard";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { useState } from "react";
import {
  Gem,
  Brain,
  Palette,
  Grid3x3,
  LayoutGrid,
  Hash,
  Worm,
} from "lucide-react";
import {
  gameMenuControllerAction,
  gameMenuInitialState,
  gameHints,
  gameControls,
  GAME_ITEMS,
  getGameMenuPosition,
} from "@/lib/games/game-menu";
import { cn } from "@/lib/utils";

import { GameControlsDialog } from "@/components/game/GameControlsDialog";
import { useNavigate } from "react-router-dom";
import { toast, Toaster } from "sonner";
import { useGameController } from "@/hooks/useGameController";
import { routes } from "@/routes";

export default function GameMenu() {
  const [state, setState] = useState(gameMenuInitialState);
  const navigate = useNavigate();

  const GAME_ICONS = {
    gomoku5: { icon: Grid3x3, color: "text-red-500" },
    gomoku4: { icon: LayoutGrid, color: "text-red-400" },
    gomoku3: { icon: Hash, color: "text-red-300" },
    snake: { icon: Worm, color: "text-green-500" },
    match3: { icon: Gem, color: "text-amber-500" },
    memory: { icon: Brain, color: "text-blue-500" },
    drawing: { icon: Palette, color: "text-pink-500" },
  };

  const renderCell = ({ row, col }) => {
    // Find if any game should be at this position
    const gameIndex = GAME_ITEMS.findIndex((_, idx) => {
      const pos = getGameMenuPosition(idx, state.rows, state.cols);
      return pos.row === row && pos.col === col;
    });

    if (gameIndex !== -1) {
      const gameKey = GAME_ITEMS[gameIndex];
      const gameConfig = GAME_ICONS[gameKey];
      const isSelected = state.menuCursor === gameIndex;
      const Icon = gameConfig.icon;

      return (
        <div
          className={cn(
            "flex items-center justify-center w-full h-full transition-all duration-300 transform select-none",
            isSelected
              ? `scale-110 drop-shadow-md ${gameConfig.color} opacity-100`
              : "scale-75 text-slate-300 dark:text-slate-700 opacity-50",
          )}
        >
          <Icon className="w-6 h-6 md:w-8 md:h-8" />
        </div>
      );
    }
    return null;
  };

  const controllerAction = (action) => {
    const newState = gameMenuControllerAction(state, action);

    if (newState.selectedGame) {
      switch (newState.selectedGame) {
        case "gomoku5":
          navigate(routes.gomoku + "?k=5");
          break;
        case "gomoku4":
          navigate(routes.gomoku + "?k=4");
          break;
        case "gomoku3":
          navigate(routes.gomoku + "?k=3");
          break;
        case "drawing":
          navigate(routes.drawing);
          break;
        case "memory":
          navigate(routes.memory);
          break;
        case "snake":
          navigate(routes.snake);
          break;
        case "match3":
          navigate(routes.match3);
          break;
        default:
          break;
      }
      return;
    }

    setState(newState);
  };

  const { handleAction } = useGameController(controllerAction);

  const activeGame = GAME_ITEMS[state.menuCursor];

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-2">Game Menu</h1>
        <h2 className="text-xl font-semibold min-h-[2rem] text-primary animate-pulse">
          {activeGame ? activeGame.toUpperCase() : "SELECT A GAME"}
        </h2>
        <div className="text text-slate-500 mt-2 min-h-[2.5rem] text-center max-w-lg">
          Use the control panel to navigate through the games
        </div>
      </div>
      <GameControlsDialog
        open={state.showControls}
        onOpenChange={(open) => {
          if (!open) handleAction("HINT");
        }}
        gameId={"default"}
        title={"Menu Controls"}
      />

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <div className="flex flex-col gap-8">
          {/* The Board */}
          <MatrixBoard
            rows={state.rows}
            cols={state.cols}
            cursorPosition={getGameMenuPosition(
              state.menuCursor,
              state.rows,
              state.cols,
            )}
            gridData={{}}
            renderCell={renderCell}
          />
          {/* A card to show the selected game and game hints */}
          <GameInfoCard
            visible={!!activeGame}
            title={activeGame ? activeGame.toUpperCase() : "Game"}
            description={
              activeGame && gameHints[activeGame]
                ? gameHints[activeGame]
                : "No hints available."
            }
          />
        </div>

        {/* The Controller */}
        <ControlPanel onAction={handleAction} />
      </div>
    </div>
  );
}
