import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  description,
  colorClass = "text-primary",
}) {
  const getTrendIcon = () => {
    if (!trend) return <Minus className="h-4 w-4" />;
    if (trend === "up") return <TrendingUp className="h-4 w-4" />;
    if (trend === "down") return <TrendingDown className="h-4 w-4" />;
    return null;
  };

  const getTrendColor = () => {
    if (!trend) return "text-muted-foreground";
    if (trend === "up") return "text-success";
    if (trend === "down") return "text-destructive";
    return "text-muted-foreground";
  };

  return (
    <Card className="p-6 transition-all hover:shadow-md">
      <div className="flex items-center justify-between space-x-4">
        <div className="flex-1 space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline space-x-2">
            <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
            {trendValue && (
              <div
                className={cn(
                  "flex items-center text-sm font-medium",
                  getTrendColor()
                )}
              >
                {getTrendIcon()}
                <span className="ml-1">{trendValue}</span>
              </div>
            )}
          </div>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {Icon && (
          <div className={cn("rounded-full bg-muted p-3", colorClass)}>
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>
    </Card>
  );
}
