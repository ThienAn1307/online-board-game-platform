import { MatrixBoard } from "../components/game/MatrixBoard";
import ReviewStats from "@/components/reviews/ReviewStats";
import { GameOverCard } from "@/components/game/GameOverCard";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useEffect, useRef } from "react";
import { submitScore } from "@/lib/api/scores";
import { useGameController } from "@/hooks/useGameController";
import { gomokuControllerAction } from "@/lib/games/gomoku";
import { X, Circle } from "lucide-react";
import { toast, Toaster } from "sonner";
import { useSearchParams } from "react-router-dom";
import { useGameSave } from "@/hooks/useGameSave";
import { GameControlsDialog } from "@/components/game/GameControlsDialog";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { useGameShell } from "@/hooks/useGameShell";
import { MatrixMenuCell } from "@/components/game/matrix/MatrixMenuCell";
import { MatrixSlotCell } from "@/components/game/matrix/MatrixSlotCell";
import { useGameBoardSize } from "@/hooks/useGameBoardSize";

export default function Gomoku() {
  /* State managed by shell */

  const [searchParams] = useSearchParams();
  const winCondition = parseInt(searchParams.get("k") || "5");

  // Determine game type based on win condition
  const gameType = `gomoku${winCondition}`;

  // Get board size from game settings
  const { width: boardWidth, height: boardHeight } = useGameBoardSize(
    gameType,
    { width: 15, height: 15 },
  );

  // Debug log to see what size is being used
  useEffect(() => {
    console.log(
      `[Gomoku ${winCondition}] Board size from hook:`,
      boardWidth,
      "x",
      boardHeight,
    );
  }, [boardWidth, boardHeight, winCondition]);

  const [gameState, setGameState] = useState(() => ({
    cursor: { row: 0, col: 0 },
    gridData: {},
    currentPlayer: "X",
    winner: null,
    winCondition,
    showControls: false,
  }));

  const submittedRef = useRef(false);
  const startRef = useRef(null);

  useEffect(() => {
    const handleScoreSubmission = async () => {
      console.log(
        `[Gomoku] useEffect triggered - winner: ${gameState.winner}, submitted: ${submittedRef.current}`,
      );

      if (!submittedRef.current && gameState.winner) {
        submittedRef.current = true;
        console.log(`[Gomoku] Winner detected: ${gameState.winner}`);

        if (gameState.winner === "X") {
          try {
            const gameId = `gomoku${winCondition}`;

            const elapsed = startRef.current
              ? Math.round((Date.now() - startRef.current) / 1000)
              : 0;

            console.log(
              `[Gomoku] Submitting score for ${gameId}, score=1, elapsed=${elapsed}`,
            );
            const result = await submitScore(gameId, 1, {
              time_elapsed: elapsed,
            });
            console.log(`[Gomoku] Score submitted successfully:`, result);
          } catch (e) {
            console.error("Score submission error:", e);
          }
        } else {
          console.log(`[Gomoku] Player O won, not submitting score`);
        }
      }
    };

    handleScoreSubmission();
  }, [gameState.winner, winCondition]);

  const { serverSaveData, fetchSaves, saveToSlot, loadFromSlot } = useGameSave(
    `gomoku${winCondition}`,
  );

  const onConfirmSave = async (slotIndex) => {
    const preview = `${gameState.currentPlayer}'s turn`;
    const isCompleted = gameState.winner !== null;
    const success = await saveToSlot(
      slotIndex,
      gameState,
      preview,
      isCompleted,
      gameState.rows,
      gameState.cols,
    );
    if (success) shell.setUiState("MENU");
  };

  const onConfirmLoad = (slotIndex) => {
    loadFromSlot(slotIndex, (data) => {
      setGameState(data);
      shell.setUiState("PLAYING");
    });
  };

  const handleRestart = () => {
    submittedRef.current = false;
    startRef.current = null;
    setGameState({
      cursor: { row: 0, col: 0 },
      gridData: {},
      currentPlayer: "X",
      winner: null,
      winCondition,
      showControls: false,
    });
    shell.setUiState("PLAYING");
    submittedRef.current = false;
    startRef.current = null;
  };

  const MENU_ROWS = 3;
  const MENU_COLS = 8;

  const shell = useGameShell({
    rows: MENU_ROWS,
    cols: MENU_COLS,
    onRestart: handleRestart,
    onEnterSave: fetchSaves,
    onConfirmSave,
    onEnterLoad: fetchSaves,
    onConfirmLoad,
    onHint: () =>
      setGameState((prev) => ({ ...prev, showControls: !prev.showControls })),
  });

  const controllerAction = (action) => {
    // mark start time on first player action
    if (!startRef.current) startRef.current = Date.now();
    try {
      // Disable game controls if writing a review
      if (shell.processShellAction(action)) return;

      if (action === "BACK" && shell.uiState === "PLAYING") {
        shell.setUiState("MENU");
        shell.setMenuCursor(0);
        return;
      }

      if (shell.uiState === "PLAYING") {
        // Pass rows and cols to the controller action
        const stateWithSize = {
          ...gameState,
          rows: boardHeight || 15,
          cols: boardWidth || 15,
        };
        const newState = gomokuControllerAction(stateWithSize, action);
        setGameState(newState);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useGameController(controllerAction);

  const gameControlKey = `gomoku${gameState.winCondition}`;

  const renderCell = (cell) => {
    if (shell.uiState === "MENU" || shell.uiState === "START_SCREEN") {
      const menuNode = MatrixMenuCell({
        cell,
        rows: MENU_ROWS,
        cols: MENU_COLS,
        menuCursor: shell.menuCursor,
        options: shell.currentOptions,
      });
      if (menuNode) return menuNode;
    }

    if (shell.uiState === "SAVE_SELECT" || shell.uiState === "LOAD_SELECT") {
      const slotNode = MatrixSlotCell({
        cell,
        slotCursor: shell.slotCursor,
        serverSaveData,
      });
      if (slotNode) return slotNode;
      return null;
    }
    if (
      (shell.uiState === "PLAYING" || shell.uiState === "MENU") &&
      cell.data
    ) {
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

  const activeCursor = shell.activeCursor || gameState.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />

      <div className="flex flex-col justify-center items-center gap-2 mb-8 w-full max-w-4xl">
        <div className="flex justify-between items-start w-full">
          <div className="flex flex-col items-start gap-1">
            <h1 className="text-4xl font-black tracking-tight mb-2 bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Gomoku
            </h1>
            <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50"></span>
              Make {gameState.winCondition} in a row to win!
            </div>
          </div>

          <ReviewStats
            gameId={`gomoku${winCondition}`}
            isDialogOpen={shell.isDialogOpen}
            setIsDialogOpen={shell.setIsDialogOpen}
          />
        </div>

        {shell.uiState !== "PLAYING" && (
          <div className="text-xs font-bold text-primary animate-pulse tracking-widest mt-4 bg-primary/10 px-3 py-1 rounded-full">
            {shell.uiState === "START_SCREEN"
              ? "START MENU"
              : shell.uiState === "MENU"
                ? "PAUSE MENU"
                : shell.uiState === "SAVE_SELECT"
                  ? "SELECT SLOT TO SAVE"
                  : "SELECT SLOT TO LOAD"}
          </div>
        )}
      </div>

      <GameControlsDialog
        open={gameState.showControls}
        onOpenChange={(open) => {
          if (!open) controllerAction("HINT");
        }}
        gameId={gameControlKey}
        title="Gomoku Controls"
      />

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <div className="flex flex-col gap-8">
          {/* The Board */}

          <MatrixBoard
            rows={shell.uiState === "PLAYING" ? boardHeight || 15 : MENU_ROWS}
            cols={shell.uiState === "PLAYING" ? boardWidth || 15 : MENU_COLS}
            cursorPosition={activeCursor}
            gridData={gameState.gridData}
            renderCell={renderCell}
            showLines={shell.uiState === "PLAYING"}
            density="high"
          />

          {/* Info Card - Only visible in non-PLAYING states */}
          <GameInfoCard
            visible={shell.uiState !== "PLAYING"}
            title={
              shell.uiState === "MENU" || shell.uiState === "START_SCREEN"
                ? shell.currentOptions[shell.menuCursor]?.label
                : shell.uiState === "SAVE_SELECT"
                  ? `Save to Slot ${shell.slotCursor + 1}`
                  : shell.uiState === "LOAD_SELECT"
                    ? `Load from Slot ${shell.slotCursor + 1}`
                    : "Game Menu"
            }
            description={
              shell.uiState === "MENU" || shell.uiState === "START_SCREEN" ? (
                "Select an option using basic controls."
              ) : shell.uiState === "SAVE_SELECT" ||
                shell.uiState === "LOAD_SELECT" ? (
                serverSaveData.slots[shell.slotCursor] ? (
                  <>
                    <div className="font-semibold">
                      {new Date(
                        serverSaveData.slots[shell.slotCursor].timestamp,
                      ).toLocaleTimeString()}
                    </div>
                    <div className="text-sm mt-1">
                      {serverSaveData.slots[shell.slotCursor].preview}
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
            onExit={shell.handleExit}
          />
        ) : (
          <MoveEnterControlPanel onAction={controllerAction} />
        )}
      </div>
    </div>
  );
}
