import React from "react";
import { cn } from "@/lib/utils";

/**
 * MatrixBoard Component
 * Renders a grid of nodes connected by lines (mesh user interface).
 *
 * @param {Object} props
 * @param {number} props.rows - Number of rows
 * @param {number} props.cols - Number of columns
 * @param {Object} [props.gridData] - Optional data map for the grid (game state)
 * @param {Function} [props.renderCell] - Optional render prop for custom cell content
 * @param {Object} props.cursorPosition - { row, col } of the active highlight
 */
export function MatrixBoard({
  rows = 10,
  cols = 10,
  gridData = {},
  renderCell,
  cursorPosition = { row: 0, col: 0 },
}) {
  return (
    <div className="flex flex-col items-center justify-center p-4 bg-slate-50/50 rounded-xl shadow-inner backdrop-blur-sm border border-slate-100 dark:bg-slate-900/50 dark:border-slate-800">
      <div
        className="grid relative"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: "0px", // explicit 0 gap, we handle spacing via padding/margins if needed, but for lines to connect we want close packing or controlled spacing
        }}
      >
        {Array.from({ length: rows }).map((_, rowIndex) =>
          Array.from({ length: cols }).map((_, colIndex) => {
            const isCursor =
              cursorPosition?.row === rowIndex &&
              cursorPosition?.col === colIndex;
            const data = gridData[`${rowIndex}-${colIndex}`];

            // Logic for connection lines
            // We draw lines to the RIGHT and BOTTOM from each node, unless it's the last one.
            const hasRightLine = colIndex < cols - 1;
            const hasBottomLine = rowIndex < rows - 1;

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className="relative flex items-center justify-center"
                style={{ width: "40px", height: "40px" }} // Fixed size cells for consistent mesh look, or could be responsive
              >
                {/* Connecting Lines (Layer 0) */}
                {hasRightLine && (
                  <div className="absolute top-1/2 left-1/2 w-full h-[2px] bg-slate-300 -z-10 dark:bg-slate-700" />
                )}
                {hasBottomLine && (
                  <div className="absolute top-1/2 left-1/2 h-full w-[2px] bg-slate-300 -z-10 dark:bg-slate-700" />
                )}

                {/* The Node (Layer 10) */}
                <div
                  className={cn(
                    "w-6 h-6 rounded-full shadow-sm transition-all duration-200 z-10 border",
                    // Base styles
                    "bg-white border-slate-300 dark:bg-slate-800 dark:border-slate-600",
                    // Cursor Highlight styles
                    isCursor &&
                      "ring-2 ring-primary ring-offset-2 scale-110 border-primary bg-primary/10 dark:ring-offset-slate-950"
                    // Custom data styles (if provided via other means, though usually valid data overwrites this)
                  )}
                >
                  {/* Optional: Render internal content (like a game piece) */}
                  {renderCell
                    ? renderCell({
                        row: rowIndex,
                        col: colIndex,
                        isCursor,
                        data,
                      })
                    : null}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
