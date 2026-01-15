import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Check,
  HelpCircle,
} from "lucide-react";
import GameButton from "@/components/game/GameButton";
import ControllerLayout from "./ControllerLayout";

/**
 * ControlPanel Component
 * Provides the 5-button interface requested: Left, Right, Enter, Back, Hint.
 *
 * @param {Object} props
 * @param {(action: 'LEFT' | 'RIGHT' | 'ENTER' | 'BACK' | 'HINT') => void} props.onAction - Action callback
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
      className: "bg-success hover:bg-success/90 text-success-foreground",
    },
    { id: "BACK", label: "Back", icon: RotateCcw, variant: "destructive" },
    {
      id: "HINT",
      label: "Hint",
      icon: HelpCircle,
      variant: "secondary",
      className:
        "bg-warning hover:bg-warning/90 text-warning-foreground border-none",
    },
  ];

  return (
    <ControllerLayout>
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
    </ControllerLayout>
  );
}
