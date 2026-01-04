import React, { useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Check,
  HelpCircle,
} from "lucide-react";

/**
 * ControlPanel Component
 * Provides the 5-button interface requested: Left, Right, Enter, Back, Hint.
 *
 * @param {Object} props
 * @param {Function} props.onAction - Callback (action) => void. actions: 'LEFT', 'RIGHT', 'ENTER', 'BACK', 'HINT'
 */
export function ControlPanel({ onAction }) {
  const buttons = [
    {
      id: "LEFT",
      label: "Left",
      icon: ArrowLeft,
      color:
        "bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700",
    },
    {
      id: "RIGHT",
      label: "Right",
      icon: ArrowRight,
      color:
        "bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700",
    },
    {
      id: "ENTER",
      label: "Enter",
      icon: Check,
      color: "bg-green-500 hover:bg-green-600 text-white",
    },
    {
      id: "BACK",
      label: "Back",
      icon: RotateCcw,
      color: "bg-red-500 hover:bg-red-600 text-white",
    },
    {
      id: "HINT",
      label: "Hint",
      icon: HelpCircle,
      color: "bg-amber-500 hover:bg-amber-600 text-white",
    },
  ];

  return (
    <div className="flex flex-col gap-4 p-6 bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl">
      <div className="text-sm font-semibold text-center text-slate-500 uppercase tracking-widest mb-2">
        Controller
      </div>

      {/* Navigation Row */}
      <div className="flex justify-center gap-4">
        <GameButton
          config={buttons.find((b) => b.id === "LEFT")}
          onClick={() => onAction("LEFT")}
        />
        <GameButton
          config={buttons.find((b) => b.id === "RIGHT")}
          onClick={() => onAction("RIGHT")}
        />
      </div>

      {/* Action Row */}
      <div className="flex justify-center gap-4 mt-2">
        <GameButton
          config={buttons.find((b) => b.id === "BACK")}
          onClick={() => onAction("BACK")}
        />
        <GameButton
          config={buttons.find((b) => b.id === "ENTER")}
          onClick={() => onAction("ENTER")}
          size="large"
        />
        <GameButton
          config={buttons.find((b) => b.id === "HINT")}
          onClick={() => onAction("HINT")}
        />
      </div>
    </div>
  );
}

function GameButton({ config, onClick, size = "normal" }) {
  const Icon = config.icon;

  const sizeClasses =
    size === "large" ? "w-20 h-20 text-3xl" : "w-16 h-16 text-2xl";

  return (
    <button
      onClick={onClick}
      className={`
        ${sizeClasses}
        ${config.color}
        flex flex-col items-center justify-center
        rounded-2xl shadow-md active:scale-95 transition-all
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400
      `}
      aria-label={config.label}
    >
      <Icon size={size === "large" ? 32 : 24} strokeWidth={2.5} />
      <span className="text-[10px] uppercase font-bold mt-1 opacity-80">
        {config.label}
      </span>
    </button>
  );
}
