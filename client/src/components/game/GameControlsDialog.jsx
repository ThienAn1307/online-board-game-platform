import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { gameControls } from "@/lib/games/game-menu";

export function GameControlsDialog({ open, onOpenChange, gameId, title }) {
  const controls = gameControls[gameId] || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl">
        <DialogHeader className="items-center space-y-6 pb-4">
          <DialogTitle className="text-3xl font-semibold text-primary tracking-widest uppercase drop-shadow-sm">
            {title || `${gameId} Controls`}
          </DialogTitle>
          <div className="w-full">
            <ul className="space-y-3 text-left w-full max-w-sm mx-auto">
              {controls.map((control, index) => (
                <li
                  key={index}
                  className="flex items-center gap-3 text-lg font-normal text-foreground/80 bg-secondary/20 p-3 rounded-lg border border-border/50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                    {index + 1}
                  </span>
                  <span>{control}</span>
                </li>
              ))}
            </ul>
          </div>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
