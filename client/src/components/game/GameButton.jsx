import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function GameButton({ config, onClick, size = "normal" }) {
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
