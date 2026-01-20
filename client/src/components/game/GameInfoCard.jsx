import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function GameInfoCard({
  title,
  description,
  visible = true,
  className,
  warning,
}) {
  return (
    <Card
      className={cn(
        "w-[20rem] mx-auto duration-500 ease-out transition-opacity",
        visible ? "opacity-100" : "opacity-0 pointer-events-none",
        className,
      )}
    >
      <CardHeader>
        <CardTitle className="text-center">{title}</CardTitle>
        <CardDescription className="text-center text-base font-normal text-slate-600 dark:text-slate-300 px-4 leading-relaxed">
          {description}
        </CardDescription>
        {warning && (
          <div className="pt-3 mt-3 border-t border-red-500/30">{warning}</div>
        )}
      </CardHeader>
    </Card>
  );
}
