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

export const START_MENU_OPTIONS = [
  { label: "Start Game", action: "START", icon: Play, color: "text-green-500" },
  {
    label: "Load Game",
    action: "LOAD",
    icon: FolderOpen,
    color: "text-orange-500",
  },
  { label: "Exit", action: "EXIT", icon: LogOut, color: "text-red-500" },
];

export const getMenuPosition = (index, rows, cols, options = MENU_OPTIONS) => {
  // Center horizontally with spacing
  const spacing = 2;
  const startCol = Math.floor((cols - options.length * spacing) / 2) + 1;
  return { row: Math.floor(rows / 2), col: startCol + index * spacing };
};

export function MatrixMenuCell({
  cell,
  rows,
  cols,
  menuCursor,
  options = MENU_OPTIONS,
}) {
  const menuIndex = options.findIndex((_, idx) => {
    const pos = getMenuPosition(idx, rows, cols, options);
    return pos.row === cell.row && pos.col === cell.col;
  });

  if (menuIndex !== -1) {
    const option = options[menuIndex];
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
