import { Button } from "@/components/ui/button";
import { RotateCcw, LogOut } from "lucide-react";
import ControllerLayout from "@/components/game/ControllerLayout";
import { cn } from "@/lib/utils";

export function GameOverCard({
  title,
  description,
  onRestart,
  onExit,
  className,
}) {
  return (
    <ControllerLayout>
      <div
        className={cn(
          "flex flex-col items-center justify-between h-full gap-4",
          className
        )}
      >
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-primary tracking-widest uppercase drop-shadow-sm">
            {title}
          </h2>
          <p className="text-sm font-medium text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex w-full items-center justify-center gap-4">
          <Button
            size="icon"
            variant="destructive"
            onClick={onExit}
            className="h-12 w-12 rounded-full shadow-md"
            title="Exit Game"
          >
            <LogOut className="w-5 h-5" />
          </Button>
          <Button
            size="icon"
            variant="default"
            onClick={onRestart}
            className="h-16 w-16 rounded-full shadow-lg bg-success hover:bg-success/90 text-success-foreground"
            title="Play Again"
          >
            <RotateCcw className="w-8 h-8" />
          </Button>
        </div>
      </div>
    </ControllerLayout>
  );
}
