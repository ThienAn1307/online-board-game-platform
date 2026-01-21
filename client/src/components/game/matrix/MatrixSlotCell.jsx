import React from "react";
import { Save, FolderOpen } from "lucide-react";

// 3x3 Grid of slots
export const getSlotPosition = (index) => {
  const row = Math.floor(index / 3);
  const col = index % 3;
  // Map to board coordinates for 3x8 menu grid
  // Rows: 0, 1, 2
  // Cols: 1, 4, 7 (spaced out)
  return { row: row, col: 1 + col * 3 };
};

export function MatrixSlotCell({ cell, slotCursor, serverSaveData }) {
  const slotIndex = Array.from({ length: 9 }).findIndex((_, idx) => {
    const pos = getSlotPosition(idx);
    return pos.row === cell.row && pos.col === cell.col;
  });

  if (slotIndex !== -1) {
    const isSelected = slotCursor === slotIndex;
    const slotData = serverSaveData.slots[slotIndex];
    const isEmpty = !slotData;

    return (
      <div
        className={`flex flex-col items-center justify-center transition-all duration-300 w-full h-full scale-75 ${
          isSelected
            ? "z-20 text-primary drop-shadow-lg"
            : "opacity-60 grayscale"
        }`}
      >
        {isEmpty ? (
          <FolderOpen
            size={20}
            className={isSelected ? "text-primary" : "text-slate-400"}
          />
        ) : (
          <Save size={20} className="text-blue-500" />
        )}
      </div>
    );
  }
  return null;
}
