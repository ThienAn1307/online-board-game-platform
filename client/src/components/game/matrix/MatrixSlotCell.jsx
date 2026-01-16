import React from "react";
import { Save, FolderOpen } from "lucide-react";

// 3x3 Grid of slots
export const getSlotPosition = (index) => {
  const row = Math.floor(index / 3);
  const col = index % 3;
  // Map to board coordinates (spaced out) e.g., (1,1), (1,4), (1,7)...
  return { row: 1 + row * 3, col: 1 + col * 3 };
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
        className={`flex flex-col items-center justify-center transition-all duration-300 ${
          isSelected
            ? "scale-[2.0] z-20 bg-background/80 rounded-lg shadow-xl border border-primary p-1"
            : "opacity-60 grayscale"
        }`}
      >
        {isEmpty ? (
          <FolderOpen
            size={16}
            className={isSelected ? "text-primary" : "text-slate-400"}
          />
        ) : (
          <Save size={16} className="text-blue-500" />
        )}

        {isSelected && (
          <div className="absolute top-full mt-2 bg-popover text-popover-foreground text-[10px] p-2 rounded w-32 border z-50 pointer-events-none">
            <div className="font-bold">Slot {slotIndex + 1}</div>
            <div>
              {isEmpty
                ? "Empty"
                : new Date(slotData.timestamp).toLocaleTimeString()}
            </div>
            {!isEmpty && <div>{slotData.preview}</div>}
          </div>
        )}
      </div>
    );
  }
  return null;
}
