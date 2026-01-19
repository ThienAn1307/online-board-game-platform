import { useEffect, useState } from "react";
import { StatsCard } from "@/components/admin/StatsCard";
import { UserGrowthChart } from "@/components/admin/charts/UserGrowthChart";
import { GameActivityChart } from "@/components/admin/charts/GameActivityChart";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Activity, Trophy, TrendingUp, Star, Flame } from "lucide-react";
import { toast } from "sonner";
import { getStats, getTimeSeriesStats } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

const PERIODS = [
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "year", label: "This Year" },
  { value: "all", label: "All Time" },
];

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("month");
  const [stats, setStats] = useState(null);
  const [userChartData, setUserChartData] = useState([]);
  const [activityChartData, setActivityChartData] = useState([]);

  useEffect(() => {
    fetchData();
  }, [selectedPeriod]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch stats
      const statsData = await getStats(selectedPeriod);
      setStats(statsData);

      // Fetch user growth chart data
      const userGrowth = await getTimeSeriesStats(selectedPeriod, "users");
      console.log("User growth response:", userGrowth);
      console.log("User growth data:", userGrowth.data);
      setUserChartData(userGrowth.data || []);

      // Fetch activity chart data
      const activity = await getTimeSeriesStats(selectedPeriod, "scores");
      console.log("Activity response:", activity);
      setActivityChartData(activity.data || []);
    } catch (error) {
      console.error("Error fetching admin data:", error);
      toast.error(error.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your application statistics and metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          {PERIODS.map((period) => (
            <Button
              key={period.value}
              variant={selectedPeriod === period.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod(period.value)}
            >
              {period.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Users"
          value={stats?.stats?.total_users || 0}
          icon={Users}
          colorClass="text-blue-500 dark:text-blue-400"
          description="All registered users"
        />
        <StatsCard
          title="Active Users"
          value={stats?.stats?.active_users || 0}
          icon={Activity}
          colorClass="text-green-500 dark:text-green-400"
          description="Currently active accounts"
        />
        <StatsCard
          title={selectedPeriod === "all" ? "Total Scores" : "New Scores"}
          value={stats?.stats?.total_scores || 0}
          icon={Trophy}
          colorClass="text-amber-500 dark:text-amber-400"
          description={`Scores ${selectedPeriod === "all" ? "all time" : "this period"}`}
        />
        <StatsCard
          title="Games Played"
          value={stats?.stats?.games_played || 0}
          icon={TrendingUp}
          colorClass="text-purple-500 dark:text-purple-400"
          description={`Different games ${selectedPeriod === "all" ? "available" : "played"}`}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <UserGrowthChart data={userChartData} period={selectedPeriod} />
        <GameActivityChart data={activityChartData} period={selectedPeriod} />
      </div>

      {/* Hot Games & Best Rated */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Hot Games */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500/10">
                <Flame className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Hot Games</h3>
                <p className="text-sm text-muted-foreground">
                  Most active games {selectedPeriod !== "all" && "this period"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {stats?.hot_games?.length > 0 ? (
                stats.hot_games.slice(0, 5).map((game, index) => (
                  <div
                    key={game.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{game.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {game.category}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary">
                        {game.active_players}
                      </p>
                      <p className="text-xs text-muted-foreground">players</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No active games in this period
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Best Rated Games */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10">
                <Trophy className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Best Rated</h3>
                <p className="text-sm text-muted-foreground">
                  Top rated games {selectedPeriod !== "all" && "this period"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {stats?.best_rated_games?.length > 0 ? (
                stats.best_rated_games.slice(0, 5).map((game, index) => (
                  <div
                    key={game.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10 text-amber-500 text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{game.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {game.review_count} reviews
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                      <p className="font-semibold">
                        {game.avg_rating.toFixed(1)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No rated games in this period
                </p>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Users */}
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Recent Users</h3>
            <p className="text-sm text-muted-foreground">
              Latest registered users
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-sm font-medium text-muted-foreground">
                    Username
                  </th>
                  <th className="text-left p-3 text-sm font-medium text-muted-foreground">
                    Email
                  </th>
                  <th className="text-left p-3 text-sm font-medium text-muted-foreground">
                    Display Name
                  </th>
                  <th className="text-left p-3 text-sm font-medium text-muted-foreground">
                    Role
                  </th>
                  <th className="text-left p-3 text-sm font-medium text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats?.recent_users?.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="p-3">{user.username}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">{user.display_name}</td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "px-2 py-1 rounded text-xs font-medium",
                          user.is_admin
                            ? "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200",
                        )}
                      >
                        {user.is_admin ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "px-2 py-1 rounded text-xs font-medium",
                          user.is_active
                            ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
                            : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200",
                        )}
                      >
                        {user.is_active ? "Active" : "Locked"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );
}
