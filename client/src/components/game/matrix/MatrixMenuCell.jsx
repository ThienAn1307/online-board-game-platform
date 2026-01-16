import React from "react";
import { Play, Save, FolderOpen, LogOut } from "lucide-react";

export const MENU_OPTIONS = [
  { label: "Resume", action: "RESUME", icon: Play },
  { label: "Save Game", action: "SAVE", icon: Save },
  { label: "Load Game", action: "LOAD", icon: FolderOpen },
  { label: "Exit", action: "EXIT", icon: LogOut },
];

export const getMenuPosition = (index, rows, cols) => {
  // Center vertically with spacing
  const startRow = Math.floor((rows - MENU_OPTIONS.length * 2) / 2) + 1;
  return { row: startRow + index * 2, col: Math.floor(cols / 2) };
};

export function MatrixMenuCell({ cell, rows, cols, menuCursor }) {
  const menuIndex = MENU_OPTIONS.findIndex((_, idx) => {
    const pos = getMenuPosition(idx, rows, cols);
    return pos.row === cell.row && pos.col === cell.col;
  });

  if (menuIndex !== -1) {
    const option = MENU_OPTIONS[menuIndex];
    const isSelected = menuCursor === menuIndex;
    const Icon = option.icon;

    return (
      <div
        className={`flex items-center justify-center transition-all duration-300 ${
          isSelected ? "scale-150 text-primary" : "text-slate-400 opacity-50"
        }`}
      >
        <Icon size={24} />
        {isSelected && (
          <span className="absolute left-full ml-2 whitespace-nowrap bg-background border px-2 py-1 rounded shadow-lg text-xs font-bold z-50">
            {option.label}
          </span>
        )}
      </div>
    );
  }
  return null;
}
