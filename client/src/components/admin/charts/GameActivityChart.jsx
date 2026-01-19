import { Card } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

export function GameActivityChart({ data, period }) {
  const formatXAxis = (dateStr) => {
    try {
      const date = new Date(dateStr);
      if (period === "week" || period === "month") {
        return format(date, "MMM dd");
      }
      return format(date, "MMM yyyy");
    } catch {
      return dateStr;
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Game Activity</h3>
          <p className="text-sm text-muted-foreground">
            Game scores submitted over time
          </p>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-muted"
              strokeOpacity={0.3}
            />
            <XAxis
              dataKey="date"
              tickFormatter={formatXAxis}
              className="text-xs"
              stroke="#64748b"
              tick={{ fill: "#64748b" }}
            />
            <YAxis
              className="text-xs"
              stroke="#64748b"
              tick={{ fill: "#64748b" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                color: "#1e293b",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
              labelFormatter={(value) => {
                try {
                  return format(new Date(value), "PPP");
                } catch {
                  return value;
                }
              }}
            />
            <Bar dataKey="count" fill="#60a5fa" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
