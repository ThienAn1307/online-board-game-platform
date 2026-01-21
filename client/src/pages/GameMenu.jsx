import { ControlPanel } from "@/components/game/ControlPanel";
import { MatrixBoard } from "@/components/game/MatrixBoard";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { useState, useEffect } from "react";
import {
  Gem,
  Brain,
  Palette,
  Grid3x3,
  Grid2x2,
  Hash,
  Worm,
  AlertTriangle,
  HashIcon,
} from "lucide-react";
import {
  gameMenuControllerAction,
  gameMenuInitialState,
  gameHints,
  gameControls,
  getGameMenuPosition,
} from "@/lib/games/game-menu";
import { cn } from "@/lib/utils";

import { GameControlsDialog } from "@/components/game/GameControlsDialog";
import { useNavigate } from "react-router-dom";
import { toast, Toaster } from "sonner";
import { useGameController } from "@/hooks/useGameController";
import { routes } from "@/routes";
import { fetchGames, clearGamesCache } from "@/lib/gamesCache";

export default function GameMenu() {
  const [state, setState] = useState(gameMenuInitialState);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch games from API
  useEffect(() => {
    const fetchGamesData = async () => {
      try {
        setLoading(true);
        // Clear cache to ensure fresh data
        clearGamesCache();
        const gamesList = await fetchGames();
        setGames(gamesList || []);
      } catch (error) {
        console.error("Failed to load games:", error);
        toast.error("Failed to load games");
        setGames([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGamesData();
  }, []); // Empty dependency - only run on mount

  const GAME_ICONS = {
    gomoku5: { icon: Grid3x3, color: "text-red-500" },
    gomoku4: { icon: Grid2x2, color: "text-red-400" },
    gomoku3: { icon: Hash, color: "text-red-200" },
    snake: { icon: Worm, color: "text-green-500" },
    match3: { icon: Gem, color: "text-amber-500" },
    memory: { icon: Brain, color: "text-blue-500" },
    drawing: { icon: Palette, color: "text-pink-500" },
  };

  // Get base game type (e.g., "gomoku3" -> "gomoku")
  const getBaseGameType = (gameType) => {
    if (gameType.startsWith("gomoku")) return "gomoku";
    return gameType;
  };

  // Map game type to route and query params
  const getGameRoute = (gameType) => {
    const typeMap = {
      gomoku5: routes.gomoku,
      gomoku4: routes.gomoku + "?k=4",
      gomoku3: routes.gomoku + "?k=3",
      snake: routes.snake,
      match3: routes.match3,
      memory: routes.memory,
      drawing: routes.drawing,
    };

    let route = typeMap[gameType] || null;

    // Add query params for gomoku variants
    if (route && gameType.startsWith("gomoku")) {
      const winCondition = gameType.replace("gomoku", ""); // "3", "4", or "5"
      if (winCondition) {
        route = `${route}?k=${winCondition}`;
      }
    }

    return route;
  };

  const renderCell = ({ row, col }) => {
    if (loading || games.length === 0) return null;

    // Find if any game should be at this position
    const gameIndex = games.findIndex((_, idx) => {
      const pos = getGameMenuPosition(
        idx,
        state.rows,
        state.cols,
        games.length,
      );
      return pos.row === row && pos.col === col;
    });

    if (gameIndex !== -1) {
      const game = games[gameIndex];
      const gameConfig = GAME_ICONS[game.type] || {
        icon: Grid3x3,
        color: "text-gray-500",
      };
      const isSelected = state.menuCursor === gameIndex;
      const Icon = gameConfig.icon;
      const isDisabled = !game.is_active;

      return (
        <div
          className={cn(
            "flex items-center justify-center w-full h-full transition-all duration-300 transform select-none",
            isDisabled && "opacity-30",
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
    if (games.length === 0) return;

    const newState = {
      ...state,
      menuCursor: state.menuCursor,
      showControls: state.showControls,
    };

    switch (action) {
      case "LEFT":
        newState.menuCursor =
          state.menuCursor > 0 ? state.menuCursor - 1 : games.length - 1;
        break;
      case "RIGHT":
        newState.menuCursor =
          state.menuCursor < games.length - 1 ? state.menuCursor + 1 : 0;
        break;
      case "ENTER": {
        const selectedGame = games[state.menuCursor];

        // Check if game is disabled
        if (!selectedGame.is_active) {
          toast.error("Game not available");
          return;
        }

        const route = getGameRoute(selectedGame.type);
        if (route) {
          navigate(route);
        } else {
          toast.error("Game not available");
        }
        return;
      }
      case "HINT":
        newState.showControls = !state.showControls;
        break;
      default:
        break;
    }

    setState(newState);
  };

  const { handleAction } = useGameController(controllerAction);

  const activeGame = games.length > 0 ? games[state.menuCursor] : null;

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading games...</p>
        </div>
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-xl text-muted-foreground">No games available</p>
          <p className="text-sm text-muted-foreground">Contact administrator</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-2">Game Menu</h1>
        <h2 className="text-xl font-semibold min-h-8 text-primary animate-pulse">
          {activeGame ? activeGame.name.toUpperCase() : "SELECT A GAME"}
        </h2>
        <div className="text text-slate-500 mt-2 min-h-10 text-center max-w-lg">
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
              games.length,
            )}
            gridData={{}}
            renderCell={renderCell}
          />
          {/* A card to show the selected game and game hints */}
          <GameInfoCard
            visible={!!activeGame}
            title={activeGame ? activeGame.name.toUpperCase() : "Game"}
            description={activeGame?.description || "No description available."}
            className={
              !activeGame?.is_active ? "border-red-500/50 bg-red-500/5" : ""
            }
            warning={
              activeGame && !activeGame.is_active ? (
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-semibold text-sm">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>This game is currently disabled</span>
                </div>
              ) : null
            }
          />
        </div>

        {/* The Controller */}
        <ControlPanel onAction={handleAction} />
      </div>
    </div>
  );
}
