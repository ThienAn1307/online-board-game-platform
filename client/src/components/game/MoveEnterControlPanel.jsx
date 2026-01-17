import ControllerLayout from "@/components/game/ControllerLayout";
import GameButton from "./GameButton";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  LogOut,
  HelpCircle,
} from "lucide-react";

const buttons = [
  { id: "LEFT", label: "Left", icon: ArrowLeft, variant: "secondary" },
  { id: "RIGHT", label: "Right", icon: ArrowRight, variant: "secondary" },
  { id: "UP", label: "Up", icon: ArrowUp, variant: "secondary" },
  { id: "DOWN", label: "Down", icon: ArrowDown, variant: "secondary" },
  {
    id: "ENTER",
    label: "Enter",
    icon: Check,
    variant: "default",
    className:
      "bg-success hover:bg-success/90 hover:text-success-foreground text-success-foreground border-none",
  },
  {
    id: "BACK",
    label: "Back",
    icon: LogOut,
    variant: "destructive",
    className:
      "bg-destructive hover:bg-destructive/90 hover:text-destructive-foreground text-destructive-foreground border-none",
  },
  {
    id: "HINT",
    label: "Hint",
    icon: HelpCircle,
    variant: "outline",
    className:
      "bg-warning hover:bg-warning/90 hover:text-warning-foreground dark:bg-warning/90 dark:hover:bg-warning/90 dark:hover:text-warning-foreground text-warning-foreground border-none",
  },
];

export default function MoveEnterControlPanel({ onAction }) {
  return (
    <ControllerLayout>
      <div className="flex flex-col gap-4">
        <div className="flex gap-4 justify-center">
          <GameButton
            config={buttons.find((b) => b.id === "UP")}
            onClick={() => onAction("UP")}
          />
        </div>

        <div className="flex gap-4 justify-center">
          <GameButton
            config={buttons.find((b) => b.id === "LEFT")}
            onClick={() => onAction("LEFT")}
          />
          <GameButton
            config={buttons.find((b) => b.id === "ENTER")}
            onClick={() => onAction("ENTER")}
          />
          <GameButton
            config={buttons.find((b) => b.id === "RIGHT")}
            onClick={() => onAction("RIGHT")}
          />
        </div>

        <div className="flex gap-4 justify-center">
          <GameButton
            config={buttons.find((b) => b.id === "DOWN")}
            onClick={() => onAction("DOWN")}
          />
        </div>

        <div className="flex gap-4 justify-center">
          <GameButton
            config={buttons.find((b) => b.id === "BACK")}
            onClick={() => onAction("BACK")}
          />

          <GameButton
            config={buttons.find((b) => b.id === "HINT")}
            onClick={() => onAction("HINT")}
          />
        </div>
      </div>
    </ControllerLayout>
  );
}
