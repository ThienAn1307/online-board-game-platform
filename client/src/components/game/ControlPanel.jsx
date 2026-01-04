import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Check,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * ControlPanel Component
 * Provides the 5-button interface requested: Left, Right, Enter, Back, Hint.
 * Uses Shadcn UI components.
 *
 * @param {Object} props
 * @param {Function} props.onAction - Callback (action) => void. actions: 'LEFT', 'RIGHT', 'ENTER', 'BACK', 'HINT'
 */
export function ControlPanel({ onAction }) {
  const buttons = [
    { id: "LEFT", label: "Left", icon: ArrowLeft, variant: "secondary" },
    { id: "RIGHT", label: "Right", icon: ArrowRight, variant: "secondary" },
    {
      id: "ENTER",
      label: "Enter",
      icon: Check,
      variant: "default",
      className: "bg-green-600 hover:bg-green-700 text-white",
    },
    { id: "BACK", label: "Back", icon: RotateCcw, variant: "destructive" },
    {
      id: "HINT",
      label: "Hint",
      icon: HelpCircle,
      variant: "secondary",
      className: "bg-amber-500 hover:bg-amber-600 text-white border-none",
    },
  ];

  return (
    <Card className="flex flex-col gap-6 p-6 w-full max-w-sm mx-auto shadow-xl bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="text-xs font-bold text-center text-muted-foreground uppercase tracking-[0.2em] mb-2">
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
      <div className="flex justify-center gap-4 items-center">
        <GameButton
          config={buttons.find((b) => b.id === "BACK")}
          onClick={() => onAction("BACK")}
        />
        <div className="transform scale-110">
          <GameButton
            config={buttons.find((b) => b.id === "ENTER")}
            onClick={() => onAction("ENTER")}
            size="large"
          />
        </div>
        <GameButton
          config={buttons.find((b) => b.id === "HINT")}
          onClick={() => onAction("HINT")}
        />
      </div>
    </Card>
  );
}

function GameButton({ config, onClick, size = "normal" }) {
  const Icon = config.icon;
  const isLarge = size === "large";

  return (
    <Button
      variant={config.variant || "secondary"}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-1 transition-all active:scale-95",
        isLarge ? "h-20 w-20 rounded-2xl" : "h-16 w-16 rounded-xl",
        config.className
      )}
      aria-label={config.label}
    >
      <Icon size={isLarge ? 32 : 24} strokeWidth={2.5} />
      <span className="text-[10px] uppercase font-bold opacity-90">
        {config.label}
      </span>
    </Button>
  );
}
