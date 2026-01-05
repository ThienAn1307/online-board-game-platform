import { Card } from "@/components/ui/card";

export default function ControllerLayout({ children }) {
  return (
    <Card className="flex flex-col gap-6 p-6 w-full max-w-sm mx-auto shadow-xl bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="text-xs font-bold text-center text-muted-foreground uppercase tracking-[0.2em] mb-2">
        Controller
      </div>
      {children}
    </Card>
  );
}
