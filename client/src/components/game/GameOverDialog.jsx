import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RotateCcw, LogOut } from "lucide-react";

export function GameOverDialog({
  open,
  title,
  description,
  onRestart,
  onExit,
}) {
  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md border-2 border-primary/20 bg-background/95 backdrop-blur shadow-2xl [&>button]:hidden">
        <DialogHeader className="items-center space-y-4 pb-4">
          <DialogTitle className="text-4xl font-bold text-primary tracking-widest uppercase drop-shadow-sm text-center">
            {title}
          </DialogTitle>
          <DialogDescription className="text-xl text-center font-medium">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col sm:flex-row gap-3 sm:justify-center w-full">
          <Button
            size="lg"
            onClick={onExit}
            className="w-full sm:w-auto gap-2 border-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground border-none"
          >
            <LogOut className="w-5 h-5" />
            Exit Game
          </Button>
          <Button
            size="lg"
            onClick={onRestart}
            className="w-full sm:w-auto gap-2 font-bold bg-success hover:bg-success/90 text-success-foreground border-none"
          >
            <RotateCcw className="w-5 h-5" />
            Play Again
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
