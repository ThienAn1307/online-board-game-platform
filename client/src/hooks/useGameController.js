import { useEffect, useCallback } from "react";

/**
 * useGameController Hook
 * Centralizes input logic from both On-Screen Buttons and Keyboard.
 *
 * @param {Function} onAction - Callback (action) => void
 * Supported Actions: 'UP', 'DOWN', 'LEFT', 'RIGHT', 'ENTER', 'BACK', 'HINT'
 * Note: 'UP' and 'DOWN' are only available via Keyboard for dev testing,
 * since the requirement specifies only 5 buttons (Left/Right only) for the UI.
 */
export function useGameController(onAction) {
  const handleAction = useCallback(
    (action) => {
      if (onAction) {
        onAction(action);
      }
    },
    [onAction]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Prevent default scrolling for arrow keys
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Enter",
          "Backspace",
          "h",
        ].includes(e.key)
      ) {
        if (e.key !== "h") e.preventDefault();
      }

      switch (e.key) {
        case "ArrowUp":
          handleAction("UP");
          break;
        case "ArrowDown":
          handleAction("DOWN");
          break;
        case "ArrowLeft":
          handleAction("LEFT");
          break;
        case "ArrowRight":
          handleAction("RIGHT");
          break;
        case "Enter":
          handleAction("ENTER");
          break;
        case "Backspace":
        case "Escape":
          handleAction("BACK");
          break;
        case "h":
        case "H":
          handleAction("HINT");
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleAction]);

  return {
    handleAction, // Exposed for the ControlPanel to call
  };
}
