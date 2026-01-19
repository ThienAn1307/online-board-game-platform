import { MatrixBoard } from "../components/game/MatrixBoard";
import Reviews from "@/components/Reviews";
import MoveEnterControlPanel from "@/components/game/MoveEnterControlPanel";
import { useState, useRef, useEffect } from "react";
import { useGameController } from "@/hooks/useGameController";
import { drawingControllerAction } from "@/lib/games/drawing";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { gameControls } from "@/lib/games/game-menu";
import { GameInfoCard } from "@/components/game/GameInfoCard";
import { toast, Toaster } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  MatrixMenuCell,
  MENU_OPTIONS,
  START_MENU_OPTIONS,
  getMenuPosition,
} from "@/components/game/matrix/MatrixMenuCell";

import {
  MatrixSlotCell,
  getSlotPosition,
} from "@/components/game/matrix/MatrixSlotCell";
import { saveGame, loadGame } from "@/lib/gameService";

export default function DrawingBoard() {
  const navigate = useNavigate();
  const rows = 15;
  const cols = 15;

  const [uiState, setUiState] = useState("START_SCREEN");
  const [menuCursor, setMenuCursor] = useState(0);
  const [slotCursor, setSlotCursor] = useState(0);
  const [serverSaveData, setServerSaveData] = useState({ slots: {} });
  const [isReviewing, setIsReviewing] = useState(false);

  const [state, setState] = useState({
    cursor: { row: 0, col: 0 },
    gridData: {},
    rows: 15,
    cols: 15,
    showControls: false,
  });

  const handleExit = () => {
    navigate("/game");
  };

  const handleRestart = () => {
    setState({
      cursor: { row: 0, col: 0 },
      gridData: {},
      rows: 15,
      cols: 15,
      showControls: false,
    });
    setUiState("PLAYING");
  };

  const fetchSaves = async () => {
    try {
      const gameKey = "drawing";
      const data = await loadGame(gameKey);
      if (data && data.state_data && data.state_data.slots) {
        setServerSaveData(data.state_data);
      } else {
        setServerSaveData({ slots: {} });
      }
    } catch (err) {
      console.error("Failed to fetch saves", err);
      setServerSaveData({ slots: {} });
    }
  };

  const handleSaveToSlot = async (slotIndex) => {
    const newSlots = { ...serverSaveData.slots };
    newSlots[slotIndex] = {
      ...state,
      timestamp: new Date().toISOString(),
      preview: `Drawing`, // Drawing board doesn't have score/time, so just a label
    };

    const newData = { ...serverSaveData, slots: newSlots };
    const gameKey = "drawing";

    try {
      await saveGame(gameKey, newData);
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
      setState(slotData);
      toast.success(`Loaded Game from Slot ${slotIndex + 1}`);
      setUiState("PLAYING");
    } else {
      toast.error("Slot is empty!");
    }
  };

  const handleMenuAction = async (action) => {
    const currentOptions =
      uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;

    if (action === "LEFT") {
      setMenuCursor((prev) =>
        prev > 0 ? prev - 1 : currentOptions.length - 1,
      );
    } else if (action === "RIGHT") {
      setMenuCursor((prev) =>
        prev < currentOptions.length - 1 ? prev + 1 : 0,
      );
    } else if (action === "ENTER") {
      const selected = currentOptions[menuCursor];

      if (selected.action === "START") handleRestart();
      else if (selected.action === "RESUME") setUiState("PLAYING");
      else if (selected.action === "EXIT") handleExit();
      else if (selected.action === "HELP") {
        setState((prev) => ({ ...prev, showControls: true }));
      } else if (selected.action === "SAVE") {
        await fetchSaves();
        setUiState("SAVE_SELECT");
        setSlotCursor(0);
      } else if (selected.action === "LOAD") {
        await fetchSaves();
        setUiState("LOAD_SELECT");
        setSlotCursor(0);
      }
    } else if (action === "BACK") {
      if (uiState === "MENU") setUiState("PLAYING");
      if (uiState === "START_SCREEN") handleExit();
    }
  };

  const handleSlotAction = (action) => {
    if (action === "BACK") {
      const hasStarted = Object.keys(state.gridData).length > 0;
      setUiState(hasStarted ? "MENU" : "START_SCREEN");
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
    // Disable game controls if writing a review
    if (isReviewing) return;

    if (action === "HINT") {
      setState((prev) => ({ ...prev, showControls: !prev.showControls }));
      return;
    }

    if (uiState === "MENU" || uiState === "START_SCREEN") {
      handleMenuAction(action);
      return;
    }
    if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      handleSlotAction(action);
      return;
    }

    if (action === "BACK" && uiState === "PLAYING") {
      setUiState("MENU");
      setMenuCursor(0);
      return;
    }

    if (uiState !== "PLAYING") return;

    const newState = drawingControllerAction(state, action);
    setState(newState);
  };

  useGameController(controllerAction);

  const renderCell = ({ data, row, col }) => {
    if (uiState === "MENU" || uiState === "START_SCREEN") {
      const options =
        uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
      const menuCell = { data: null, row, col };

      const menuNode = MatrixMenuCell({
        cell: menuCell,
        rows: state.rows,
        cols: state.cols,
        menuCursor,
        options,
      });
      if (menuNode) return menuNode;
    }

    if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      const slotCell = { data: null, row, col };
      const slotNode = MatrixSlotCell({
        cell: slotCell,
        slotCursor,
        serverSaveData,
      });
      if (slotNode) return slotNode;
      return null;
    }

    if (uiState === "PLAYING") {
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

  const options =
    uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;
  const activeCursor =
    uiState === "MENU" || uiState === "START_SCREEN"
      ? getMenuPosition(menuCursor, state.rows, state.cols, options)
      : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT"
        ? getSlotPosition(slotCursor)
        : state.cursor;

  return (
    <div className="h-full w-full flex flex-col items-center space-y-4">
      <Toaster position="top-center" />
      <div className="flex flex-col justify-center items-center gap-2">
        <h1 className="text-3xl font-bold">Drawing Board</h1>
        <div className="text-sm text-slate-500">
          Press ENTER to cycle colors (Black &rarr; Red &rarr; Blue &rarr; Green
          &rarr; Yellow &rarr; Erase)
        </div>
        {uiState !== "PLAYING" && (
          <div className="text-xs font-bold text-primary animate-pulse mt-2">
            {uiState === "START_SCREEN"
              ? "START MENU"
              : uiState === "MENU"
                ? "PAUSE MENU"
                : uiState === "SAVE_SELECT"
                  ? "SELECT SLOT TO SAVE"
                  : "SELECT SLOT TO LOAD"}
          </div>
        )}
        <div className="mt-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Reviews
              </Button>
            </DialogTrigger>
            <DialogContent className="p-0 bg-transparent border-none shadow-none w-auto max-w-[90vw] md:max-w-5xl">
              <DialogTitle className="hidden">Reviews</DialogTitle>
              <div className="w-full">
                <Reviews
                  gameId="drawing"
                  onWritingStateChange={setIsReviewing}
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Dialog
        open={state.showControls}
        onOpenChange={(open) => {
          if (!open) controllerAction("HINT");
        }}
      >
        <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl">
          <DialogHeader className="items-center space-y-6 pb-4">
            <DialogTitle className="text-3xl font-semibold text-primary tracking-widest uppercase drop-shadow-sm">
              Drawing Controls
            </DialogTitle>
            <div className="w-full">
              <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
                {gameControls["drawing"]?.map((control, index) => (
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
        <div className="flex flex-col gap-8">
          {/* The Board */}

          <MatrixBoard
            rows={state.rows}
            cols={state.cols}
            cursorPosition={activeCursor}
            gridData={state.gridData}
            renderCell={renderCell}
            density="high"
          />
          {/* Info Card */}
          <GameInfoCard
            visible={uiState !== "PLAYING"}
            title={
              uiState === "MENU" || uiState === "START_SCREEN"
                ? options[menuCursor]?.label
                : uiState === "SAVE_SELECT"
                  ? `Save to Slot ${slotCursor + 1}`
                  : uiState === "LOAD_SELECT"
                    ? `Load from Slot ${slotCursor + 1}`
                    : "Game Menu"
            }
            description={
              uiState === "MENU" || uiState === "START_SCREEN" ? (
                "Select an option using basic controls."
              ) : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT" ? (
                serverSaveData.slots[slotCursor] ? (
                  <>
                    <div className="font-semibold">
                      {new Date(
                        serverSaveData.slots[slotCursor].timestamp,
                      ).toLocaleTimeString()}
                    </div>
                    <div className="text-sm mt-1">
                      {serverSaveData.slots[slotCursor].preview}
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

      <div className="text-xs font-mono bg-slate-200 dark:bg-slate-900 p-4 rounded text-slate-500">
        Current Cursor: {state.cursor.row}, {state.cursor.col}
      </div>
    </div>
  );
}
