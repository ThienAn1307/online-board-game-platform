/**
 * GameTimer Component
 *
 * Displays a game timer with three states:
 * 1. Pre-start: Shows "Start moving to begin!" prompt
 * 2. Active: Shows countdown timer in MM:SS format
 * 3. Ended: Shows "Time's Up!" message
 *
 * @param {boolean} running - Whether the timer is currently running
 * @param {number} timeLeft - Remaining time in seconds
 * @param {boolean} visible - Whether to show the timer (default: true)
 */
export function GameTimer({ running, timeLeft, visible = true }) {
  if (!visible) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = (timeLeft % 60).toString().padStart(2, "0");

  return (
    <div
      className={`text-lg font-bold mt-2 px-3 py-1 rounded-lg transition-colors ${
        !running
          ? "text-muted-foreground bg-muted/50 animate-pulse"
          : timeLeft === 0
            ? "text-red-500 bg-red-500/10 font-extrabold"
            : timeLeft <= 10
              ? "text-red-500 bg-red-500/10 animate-pulse"
              : "text-primary bg-primary/10"
      }`}
    >
      {!running ? (
        <>🎮 Start moving to begin!</>
      ) : timeLeft === 0 ? (
        <>⏰ Time's Up!</>
      ) : (
        <>
          ⏱️ Time: {minutes}:{seconds}
        </>
      )}
    </div>
  );
}
