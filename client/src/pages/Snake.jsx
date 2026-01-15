import { useState, useEffect, useRef } from "react";
import { MatrixBoard } from "../components/game/MatrixBoard";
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
} from "@/components/ui/dialog";
import { gameControls } from "@/lib/games/game-menu";
import { GameOverDialog } from "@/components/game/GameOverDialog";
import { useNavigate } from "react-router-dom";

export default function Snake() {
  const navigate = useNavigate();
  const rows = 15;
  const cols = 15;

  const handleRestart = () => {
    setState(initSnakeGame(rows, cols));
    // Also reset the ref to avoid immediate collision if keys are pressed
    directionChangedRef.current = false;
  };

  const handleExit = () => {
    navigate("/game");
  };

  const [state, setState] = useState(() => initSnakeGame(rows, cols));

  const stateRef = useRef(state);
  const directionChangedRef = useRef(false);

  // Update ref when state changes
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Auto-move snake logic
  useEffect(() => {
    const interval = setInterval(() => {
      setState((prevState) => updateGameState(prevState));

      // Reset flag after new frame starts (snake moved)
      directionChangedRef.current = false;
    }, 200);

    return () => clearInterval(interval);
  }, []);

  // Handle actions from ControlPanel and Keyboard
  const handleAction = (action) => {
    // Prevent rapid input causing self-collision
    if (directionChangedRef.current) return;

    setState((prevState) => {
      const newState = snakeControllerAction(prevState, action);

      // Lock only if direction actually changed
      if (newState.direction !== prevState.direction) {
        directionChangedRef.current = true;
      }

      return newState;
    });
  };

  // Use centralized game controller hook
  useGameController(handleAction);

  // Prepare grid data for MatrixBoard
  const gridData = {};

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

  const renderCell = ({ data }) => {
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
    return null;
  };

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <div className="flex flex-col justify-center items-center gap-2">
        <h1 className="text-3xl font-bold">Snake Game</h1>
        <div className="h-8 flex items-center justify-center">
          {!state.direction && !state.gameOver && (
            <div className="text-gray-500 text-sm">
              Press any arrow key to start
            </div>
          )}
        </div>
      </div>

      <GameOverDialog
        open={state.gameOver}
        title="Game Over"
        description={`You hit a wall or yourself! Final Score: ${state.score}`}
        onRestart={handleRestart}
        onExit={handleExit}
      />

      <Dialog
        open={state.showControls}
        onOpenChange={(open) => {
          if (!open) handleAction("HINT");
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
        {/* Board */}
        <MatrixBoard
          rows={rows}
          cols={cols}
          gridData={gridData}
          renderCell={renderCell}
        />

        {/* Control Panel */}
        <MoveEnterControlPanel onAction={handleAction} />
      </div>

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Score: {state.score}
      </div>
    </div>
  );
}
