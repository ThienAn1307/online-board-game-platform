import React from "react";
import { Play, Save, FolderOpen, LogOut } from "lucide-react";

export const MENU_OPTIONS = [
  { label: "Resume", action: "RESUME", icon: Play, color: "text-green-500" },
  { label: "Save Game", action: "SAVE", icon: Save, color: "text-blue-500" },
  {
    label: "Load Game",
    action: "LOAD",
    icon: FolderOpen,
    color: "text-orange-500",
  },
  { label: "Exit", action: "EXIT", icon: LogOut, color: "text-red-500" },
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
        className={`flex items-center justify-center transition-all duration-300 w-full h-full scale-75 ${
          isSelected
            ? `drop-shadow-lg ${option.color}`
            : "text-slate-400 opacity-50"
        }`}
      >
        <Icon size={24} />
      </div>
    );
  }
  return null;
}
