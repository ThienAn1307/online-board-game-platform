import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

export function UserGrowthChart({ data, period }) {
  console.log("UserGrowthChart render:", {
    data,
    period,
    dataLength: data?.length,
  });

  const formatXAxis = (dateStr) => {
    try {
      // Handle PostgreSQL date format (YYYY-MM-DD or YYYY-MM)
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        console.warn("Invalid date:", dateStr);
        return dateStr;
      }
      if (period === "week" || period === "month") {
        return format(date, "MMM dd");
      }
      return format(date, "MMM yyyy");
    } catch (error) {
      console.error("Date format error:", error, dateStr);
      return dateStr;
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold">User Growth</h3>
          <p className="text-sm text-muted-foreground">
            New user registrations over time
          </p>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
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
            <Line
              type="monotone"
              dataKey="count"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: "#3b82f6", r: 4 }}
              activeDot={{ r: 6, fill: "#2563eb" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
