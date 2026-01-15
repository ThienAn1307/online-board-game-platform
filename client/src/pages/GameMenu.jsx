import { ControlPanel } from "@/components/game/ControlPanel";
import { MatrixBoard } from "@/components/game/MatrixBoard";
import { useState } from "react";
import {
  gameMenuControllerAction,
  gameMenuInitialState,
  gameHints,
  gameControls,
  gameMenuPositions,
} from "@/lib/games/game-menu";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import { toast, Toaster } from "sonner";
import { useGameController } from "@/hooks/useGameController";
import { routes } from "@/routes";

export default function GameMenu() {
  const [state, setState] = useState(gameMenuInitialState);
  const navigate = useNavigate();

  const renderCell = (cell) => {
    return cell.data ? (
      <div
        className={cn(
          "w-full h-full rounded-full transition-colors duration-200",
          cell.data == "gomoku5"
            ? "bg-red-500 dark:bg-red-900"
            : cell.data == "gomoku4"
            ? "bg-red-400 dark:bg-red-800"
            : cell.data == "gomoku3"
            ? "bg-red-300 dark:bg-red-700"
            : cell.data == "snake"
            ? "bg-green-500 dark:bg-green-900"
            : cell.data == "match3"
            ? "bg-yellow-500 dark:bg-yellow-900"
            : cell.data == "memory"
            ? "bg-blue-500 dark:bg-blue-900"
            : cell.data == "drawing"
            ? "bg-pink-500 dark:bg-pink-900"
            : "bg-transparent"
        )}
      />
    ) : (
      <div
        className={cn(
          "w-full h-full rounded-full transition-colors duration-200 bg-transparent"
        )}
      />
    );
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
          toast.info("Coming soon!", {
            description: " This game is still in development.",
          });
          break;
        default:
          break;
      }
      return;
    }

    setState(newState);
  };

  const { handleAction } = useGameController(controllerAction);

  const getActiveGame = () => {
    if (state.hoveringGame) return state.hoveringGame;
    const entry = Object.entries(gameMenuPositions).find(
      ([_, position]) =>
        position.row === state.cursor.row && position.col === state.cursor.col
    );
    return entry ? entry[0] : null;
  };

  const activeGame = getActiveGame();

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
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
      <Dialog
        open={state.showControls}
        onOpenChange={(open) => {
          if (!open) handleAction("HINT");
        }}
      >
        <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl">
          <DialogHeader className="items-center space-y-6 pb-4">
            <DialogTitle className="text-3xl font-semibold text-primary tracking-widest uppercase drop-shadow-sm">
              {activeGame ? activeGame.toUpperCase() : "Game Controls"}
            </DialogTitle>
            <div className="w-full">
              {activeGame && Array.isArray(gameControls[activeGame]) ? (
                <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
                  {gameControls[activeGame].map((control, index) => (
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
              ) : (
                <DialogDescription className="text-center text-lg font-normal leading-relaxed text-foreground/80">
                  <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
                    <li className="flex items-center gap-3 text-lg font-normal text-foreground/80 bg-secondary/20 p-3 rounded-lg border border-border/50">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                        1
                      </span>
                      <span>
                        Use the control panel's arrow keys to navigate through
                        the games.
                      </span>
                    </li>
                    <li className="flex items-center gap-3 text-lg font-normal text-foreground/80 bg-secondary/20 p-3 rounded-lg border border-border/50">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                        2
                      </span>
                      <span>Click Enter to select a game and play</span>
                    </li>
                  </ul>
                </DialogDescription>
              )}
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <div className="flex flex-col gap-8">
          {/* The Board */}
          <MatrixBoard
            rows={state.rows}
            cols={state.cols}
            cursorPosition={state.cursor}
            gridData={state.gridData}
            renderCell={renderCell}
          />
          {/* A card to show the selected game and game hints */}
          <Card
            className={cn(
              "w-[20rem] h-[8rem] mx-auto duration-500 ease-out",
              activeGame ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            <CardHeader>
              <CardTitle className="text-center">
                {activeGame ? activeGame.toUpperCase() : "Game"}
              </CardTitle>
              <CardDescription className="text-center text-base font-normal text-slate-600 dark:text-slate-300 px-4 leading-relaxed">
                {activeGame && gameHints[activeGame]
                  ? gameHints[activeGame]
                  : "No hints available."}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* The Controller */}
        <ControlPanel onAction={handleAction} />
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Cursor: {state.cursor.row}, {state.cursor.col}
      </div>
    </div>
  );
}
