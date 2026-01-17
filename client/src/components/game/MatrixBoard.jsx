import React from "react";
import { cn } from "@/lib/utils";

/**
 * MatrixBoard Component
 * Renders a grid of nodes connected by lines (mesh user interface).
 *
 * @param {Object} props
 * @param {number} props.rows - Number of rows
 * @param {number} props.cols - Number of columns
 * @param {Record<string, any>} [props.gridData] - Optional data map for the grid (game state). Keys for gridData are in the format "row-col" (0-indexed).
 * @param {(args: { row: number, col: number, isCursor: boolean, data: any }) => React.ReactNode} [props.renderCell] - Optional render prop
 * @param {{ row: number, col: number }} props.cursorPosition - Active highlight position
 */
export function MatrixBoard({
  rows = 10,
  cols = 10,
  gridData = {},
  renderCell,
  cursorPosition = { row: 0, col: 0 },
  showLines = true,
  density = "low", // "low", "medium", "high"
}) {
  const densityConfig = {
    low: { width: 70, height: 40, wrapperSize: 40 },
    medium: { width: 55, height: 35, wrapperSize: 35 },
    high: { width: 40, height: 30, wrapperSize: 30 },
  };

  const { width, height, wrapperSize } =
    densityConfig[density] || densityConfig["low"];

  return (
    <div
      className="flex flex-col items-center justify-center p-4 bg-slate-50/50 rounded-xl shadow-inner backdrop-blur-sm border border-slate-100 dark:bg-slate-900/50 dark:border-slate-800"
      style={{
        width: `${cols * width + (cols - 1) * 2}px`,
        height: `${rows * height + (rows - 1) * 2}px`,
      }}
    >
      <div
        className={`grid relative gap-0`}
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: rows }).map((_, rowIndex) =>
          Array.from({ length: cols }).map((_, colIndex) => {
            const isCursor =
              cursorPosition?.row === rowIndex &&
              cursorPosition?.col === colIndex;
            const data = gridData[`${rowIndex}-${colIndex}`];

            const hasRightLine = colIndex < cols - 1;
            const hasBottomLine = rowIndex < rows - 1;

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className="relative flex items-center justify-center"
                style={{ width: wrapperSize, height: wrapperSize }}
              >
                {showLines && hasRightLine && (
                  <div className="absolute top-1/2 left-1/2 w-full h-[2px] bg-slate-300 -z-10 dark:bg-slate-700" />
                )}
                {showLines && hasBottomLine && (
                  <div className="absolute top-1/2 left-1/2 h-full w-[2px] bg-slate-300 -z-10 dark:bg-slate-700" />
                )}

                <div
                  className={cn(
                    "w-6 h-6 rounded-full shadow-sm transition-all duration-200 z-10 border",
                    "bg-white border-slate-300 dark:bg-slate-800 dark:border-slate-600",
                    isCursor &&
                      "ring-2 ring-primary ring-offset-2 scale-110 border-primary bg-white dark:ring-offset-slate-950"
                  )}
                >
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
