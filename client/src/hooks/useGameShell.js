import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MENU_OPTIONS,
  START_MENU_OPTIONS,
  getMenuPosition,
} from "@/components/game/matrix/MatrixMenuCell";
import { getSlotPosition } from "@/components/game/matrix/MatrixSlotCell";

export function useGameShell({
  rows = 10,
  cols = 10,
  onRestart,
  onEnterSave,
  onConfirmSave,
  onEnterLoad,
  onConfirmLoad,
  onHint,
}) {
  const navigate = useNavigate();
  const [uiState, setUiState] = useState("START_SCREEN");
  const [menuCursor, setMenuCursor] = useState(0);
  const [slotCursor, setSlotCursor] = useState(0);
  const [isReviewing, setIsReviewing] = useState(false);

  const handleExit = () => {
    navigate("/game");
  };

  const currentOptions =
    uiState === "START_SCREEN" ? START_MENU_OPTIONS : MENU_OPTIONS;

  const activeCursor =
    uiState === "MENU" || uiState === "START_SCREEN"
      ? getMenuPosition(menuCursor, rows, cols, currentOptions)
      : uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT"
        ? getSlotPosition(slotCursor)
        : null; // null implies rely on game cursor

  const handleMenuAction = (action) => {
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

      if (selected.action === "START") {
        onRestart?.();
      } else if (selected.action === "RESUME") {
        setUiState("PLAYING");
      } else if (selected.action === "EXIT") {
        handleExit();
      } else if (selected.action === "HELP") {
        onHint?.();
      } else if (selected.action === "SAVE") {
        onEnterSave?.().then(() => {
          setUiState("SAVE_SELECT");
          setSlotCursor(0);
        });
      } else if (selected.action === "LOAD") {
        onEnterLoad?.().then(() => {
          setUiState("LOAD_SELECT");
          setSlotCursor(0);
        });
      }
    } else if (action === "BACK") {
      if (uiState === "MENU") setUiState("PLAYING");
      if (uiState === "START_SCREEN") handleExit();
    }
  };

  const handleSlotAction = (action) => {
    if (action === "BACK") {
      setUiState("MENU");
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
        onConfirmSave?.(slotCursor);
      } else if (uiState === "LOAD_SELECT") {
        onConfirmLoad?.(slotCursor);
      }
    }
  };

  const processShellAction = (action) => {
    if (isReviewing) return true; // Consume input

    if (action === "HINT") {
      onHint?.();
      return true;
    }

    if (uiState === "MENU" || uiState === "START_SCREEN") {
      handleMenuAction(action);
      return true;
    }

    if (uiState === "SAVE_SELECT" || uiState === "LOAD_SELECT") {
      // Logic from `Snake` checked `hasStarted` for BACK.
      // We will handle basic nav here.
      // If BACK is pressed, games often check if game is in progress.
      // But typically we came from MENU, so going back to MENU is safe.
      // Exception: If we were in START_SCREEN -> LOAD -> BACK -> ???
      // Current logic maps START/LOAD -> LOAD_SELECT.

      // We'll reimplement the simple slot nav here.
      // Callers can intercept if they want special behavior?
      // No, let's keep it simple.
      handleSlotAction(action);
      return true;
    }

    if (action === "BACK" && uiState === "PLAYING") {
      setUiState("MENU");
      setMenuCursor(0);
      return true;
    }

    // Not handled by shell (i.e. it's gameplay)
    return false;
  };

  return {
    uiState,
    setUiState,
    menuCursor,
    setMenuCursor,
    slotCursor,
    setSlotCursor,
    isReviewing,
    setIsReviewing,
    processShellAction,
    activeCursor,
    currentOptions,
    handleExit,
  };
}
