import React from "react";
import { Play, Save, FolderOpen, LogOut, CircleHelp } from "lucide-react";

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
  { label: "Help", action: "HELP", icon: CircleHelp, color: "text-purple-500" },
  {
    label: "Load Game",
    action: "LOAD",
    icon: FolderOpen,
    color: "text-orange-500",
  },
  { label: "Exit", action: "EXIT", icon: LogOut, color: "text-red-500" },
];

export const getMenuPosition = (index, rows, cols, options = MENU_OPTIONS) => {
  // Try spacing 2 first
  let spacing = 2;
  let width = (options.length - 1) * spacing + 1;
  let remaining = cols - width;

  // If spacing 2 yields odd remaining space (asymmetric), check if spacing 1 yields even remaining space (symmetric)
  if (remaining % 2 !== 0) {
    const width1 = (options.length - 1) * 1 + 1;
    const remaining1 = cols - width1;
    if (remaining1 % 2 === 0) {
      spacing = 1;
      width = width1;
      remaining = remaining1;
    }
  }

  // Calculate startCol to center the content
  const startCol = Math.floor(remaining / 2);

  const startRow = Math.floor((rows - 1) / 2); // Center vertical if possible, or biased up slightly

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
