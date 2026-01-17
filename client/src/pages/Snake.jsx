import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "../components/game/MoveEnterControlPanel";
import { initSnakeGame, updateGameState, snakeControllerAction } from "../lib/games/snake";
import { useGameController } from "../hooks/useGameController";

export default function Snake() {
  const rows = 15;
  const cols = 15;
  
  const [state, setState] = useState(() => initSnakeGame(rows, cols));
  
  const stateRef = useRef(state);
  const directionChangedRef = useRef(false);
  const submittedRef = useRef(false);
  const startRef = useRef(null);

  // Update ref when state changes
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (state.gameOver && !submittedRef.current) {
      submittedRef.current = true;
      const elapsed = startRef.current ? Math.round((Date.now() - startRef.current) / 1000) : 0;
      submitScore("snake", state.score || 0, { time_elapsed: elapsed }).catch(() => {});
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
      setState(prevState => updateGameState(prevState));
      
      // Reset flag after new frame starts (snake moved)
      directionChangedRef.current = false;
    }, 200);
    
    return () => clearInterval(interval);
  }, []);

  // Handle actions from ControlPanel and Keyboard
  const handleAction = (action) => {
    // Prevent rapid input causing self-collision
    if (directionChangedRef.current) return;
    
    setState(prevState => {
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
          {state.gameOver && (
            <div className="text-red-600 text-xl font-bold">
              Game Over!
            </div>
          )}
          {!state.direction && !state.gameOver && (
            <div className="text-gray-500 text-sm">Press any arrow key to start</div>
          )}
        </div>
      </div>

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