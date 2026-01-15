import { MatrixBoard } from "../components/game/MatrixBoard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState } from "react";
import { gomokuControllerAction } from "@/lib/games/gomoku";
import { X, Circle } from "lucide-react";
import { toast, Toaster } from "sonner";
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

  const [state, setState] = useState({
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

  const handleRestart = () => {
    setState({
      cursor: { row: 0, col: 0 },
      gridData: {},
      currentPlayer: "X",
      winner: null,
      rows: 10,
      cols: 10,
      winCondition,
      showControls: false,
    });
  };

  const handleExit = () => {
    navigate("/game");
  };

  const controllerAction = (action) => {
    try {
      const newState = gomokuControllerAction(state, action);
      setState(newState);
      setError(null);
    } catch (error) {
      setError(error.message);
      toast.error(error.message);
      console.log(error.message);
    }
  };

  const gameControlKey = `gomoku${state.winCondition}`;

  const renderCell = (cell) => {
    return (
      <div className="w-full h-full flex items-center justify-center">
        {cell.data &&
          (cell.data == "X" ? (
            <X className="w-4 h-4" color="blue" />
          ) : (
            <Circle className="w-4 h-4" color="red" />
          ))}
      </div>
    );
  };

  return (
    <div className="h-full w-full flex flex-col items-center p-8 space-y-8">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center">
        <h1 className="text-3xl font-bold mb-4">Gomoku</h1>
        <div className="text-sm text-slate-500">
          Make {state.winCondition} in a row to win!
        </div>
      </div>

      <GameOverDialog
        open={!!state.winner}
        title="Winner!"
        description={`Player ${state.winner} has won the game!`}
        onRestart={handleRestart}
        onExit={handleExit}
      />

      <Dialog
        open={state.showControls}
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
          rows={state.rows}
          cols={state.cols}
          cursorPosition={state.cursor}
          gridData={state.gridData}
          renderCell={renderCell}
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
