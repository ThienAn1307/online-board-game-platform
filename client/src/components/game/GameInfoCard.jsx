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
}) {
  return (
    <Card
      className={cn(
        "w-[20rem] h-[8rem] mx-auto duration-500 ease-out transition-opacity",
        visible ? "opacity-100" : "opacity-0 pointer-events-none",
        className
      )}
    >
      <CardHeader>
        <CardTitle className="text-center">{title}</CardTitle>
        <CardDescription className="text-center text-base font-normal text-slate-600 dark:text-slate-300 px-4 leading-relaxed">
          {description}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
