import { MatrixBoard } from "../components/game/MatrixBoard";
import ReviewStats from "@/components/reviews/ReviewStats";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useRef, useEffect } from "react";
import { useGameController } from "@/hooks/useGameController";
import { drawingControllerAction } from "@/lib/games/drawing";
import { Button } from "@/components/ui/button";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { GameControlsDialog } from "@/components/game/GameControlsDialog";
import { toast, Toaster } from "sonner";
import { useNavigate } from "react-router-dom";
import { MatrixMenuCell } from "@/components/game/matrix/MatrixMenuCell";

import { MatrixSlotCell } from "@/components/game/matrix/MatrixSlotCell";
import { useGameShell } from "@/hooks/useGameShell";
import { useGameSave } from "@/hooks/useGameSave";
import { useGameBoardSize } from "@/hooks/useGameBoardSize";

export default function DrawingBoard() {
  const navigate = useNavigate();

  // Get board size from game settings
  const { width: cols, height: rows } = useGameBoardSize("drawing", {
    width: 15,
    height: 15,
  });

  /* State managed by shell: uiState, menuCursor, slotCursor, isReviewing */

  const [state, setState] = useState(() => ({
    cursor: { row: 0, col: 0 },
    gridData: {},
    penDown: false,
    color: "black",
    showControls: false,
  }));

  // Derive rows and cols from game settings instead of storing in state
  const currentState = {
    ...state,
    rows,
    cols,
  };

  const [error, setError] = useState(null);

  const { serverSaveData, fetchSaves, saveToSlot, loadFromSlot } =
    useGameSave("drawing");

  const onConfirmSave = async (slotIndex) => {
    const preview = `Drawing`;
    const isCompleted = false;
    const success = await saveToSlot(
      slotIndex,
      state,
      preview,
      isCompleted,
      state.rows,
      state.cols,
    );
    if (success) shell.setUiState("MENU");
  };

  const onConfirmLoad = (slotIndex) => {
    loadFromSlot(slotIndex, (data) => {
      setState(data);
      shell.setUiState("PLAYING");
    });
  };

  const handleRestart = () => {
    setState({
      cursor: { row: 0, col: 0 },
      gridData: {},
      penDown: false,
      color: "black",
      showControls: false,
    });
    shell.setUiState("PLAYING");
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
    onExit: () => navigate("/game"),
    onHint: () =>
      setState((prev) => ({ ...prev, showControls: !prev.showControls })),
  });

  const controllerAction = (action) => {
    if (shell.processShellAction(action)) return;

    if (action === "BACK" && shell.uiState === "PLAYING") {
      shell.setUiState("MENU");
      shell.setMenuCursor(0);
      return;
    }

    if (shell.uiState === "PLAYING") {
      const newState = drawingControllerAction(currentState, action);
      setState(newState);
      setError(null);
    }
  };

  useGameController(controllerAction);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const renderCell = ({ data, row, col }) => {
    if (shell.uiState === "MENU" || shell.uiState === "START_SCREEN") {
      const menuCell = { data: null, row, col };

      const menuNode = MatrixMenuCell({
        cell: menuCell,
        rows: MENU_ROWS,
        cols: MENU_COLS,
        menuCursor: shell.menuCursor,
        options: shell.currentOptions,
      });
      if (menuNode) return menuNode;
    }

    if (shell.uiState === "SAVE_SELECT" || shell.uiState === "LOAD_SELECT") {
      const slotCell = { data: null, row, col };
      const slotNode = MatrixSlotCell({
        cell: slotCell,
        slotCursor: shell.slotCursor,
        serverSaveData,
      });
      if (slotNode) return slotNode;
      return null;
    }

    if (shell.uiState === "PLAYING" && data) {
      return (
        <div
          className="w-full h-full rounded-full transition-colors duration-200"
          style={{
            backgroundColor: data || "transparent",
            opacity: data ? 0.8 : 0,
          }}
        />
      );
    }
    return null;
  };

  const activeCursor = shell.activeCursor || currentState.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />
      <div className="flex flex-col justify-center items-center gap-2 mb-8 w-full max-w-4xl">
        <div className="flex justify-between items-start w-full">
          <div className="flex flex-col items-start gap-1">
            <h1 className="text-4xl font-black tracking-tight mb-2 bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Drawing Board
            </h1>
            <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50"></span>
              Press ENTER to cycle colors (Black &rarr; Red &rarr; Blue &rarr;
              Green &rarr; Yellow &rarr; Erase)
            </div>
          </div>

          <ReviewStats
            gameId="drawing"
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
        open={currentState.showControls}
        onOpenChange={(open) => {
          if (!open) controllerAction("HINT");
        }}
        gameId="drawing"
        title="Drawing Controls"
      />

      <div className="flex flex-col md:flex-row gap-12 items-center">
        <div className="flex flex-col gap-8">
          {/* The Board */}

          <MatrixBoard
            rows={shell.uiState === "PLAYING" ? rows : MENU_ROWS}
            cols={shell.uiState === "PLAYING" ? cols : MENU_COLS}
            cursorPosition={activeCursor}
            gridData={currentState.gridData}
            renderCell={renderCell}
            showLines={shell.uiState === "PLAYING"}
            density="high"
          />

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
        <MoveEnterControlPanel onAction={controllerAction} />
      </div>
    </div>
  );
}
