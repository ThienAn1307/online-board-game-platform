import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GameSettingsDialog } from "@/components/admin/GameSettingsDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { getStats } from "@/lib/api/admin";
import { cn } from "@/lib/utils";
import { Star, Users, Heart, MessageSquare, TrendingUp, MoreVertical, Settings } from "lucide-react";

export default function GameManagement() {
  const [loading, setLoading] = useState(true);
  const [games, setGames] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState("all");
  const [settingsDialog, setSettingsDialog] = useState({
    open: false,
    game: null,
  });

  useEffect(() => {
    fetchGames();
  }, [selectedPeriod]);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const data = await getStats(selectedPeriod);
      setGames(data.games_with_interactions || []);
    } catch (error) {
      toast.error(error.message || "Failed to load games");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSettings = (game) => {
    setSettingsDialog({
      open: true,
      game,
    });
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading games...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Game Management</h2>
          <p className="text-muted-foreground">
            Manage game availability and monitor performance
          </p>
        </div>

        <div className="flex items-center gap-2">
          {["week", "month", "year", "all"].map((period) => (
            <Button
              key={period}
              variant={selectedPeriod === period ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod(period)}
              className="capitalize"
            >
              {period === "all" ? "All Time" : `This ${period}`}
            </Button>
          ))}
        </div>
      </div>

      {/* Games Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {games.map((game) => (
          <Card
            key={game.id}
            className={cn(
              "p-6 transition-all",
              game.is_active
                ? "border-green-500/20 bg-green-500/5 dark:bg-green-500/10"
                : "border-red-500/20 bg-red-500/5 dark:bg-red-500/10 opacity-75",
            )}
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{game.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {game.category}
                  </p>
                </div>
                
                {/* Dropdown Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleOpenSettings(game)}>
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
                    <Users className="h-4 w-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Plays</p>
                    <p className="text-sm font-semibold">
                      {game.interactions.play_count || 0}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-500/10">
                    <Heart className="h-4 w-4 text-pink-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Favorites</p>
                    <p className="text-sm font-semibold">
                      {game.interactions.favorite_count || 0}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/10">
                    <MessageSquare className="h-4 w-4 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Reviews</p>
                    <p className="text-sm font-semibold">
                      {game.interactions.review_count || 0}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10">
                    <Star className="h-4 w-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Rating</p>
                    <p className="text-sm font-semibold">
                      {game.interactions.avg_rating > 0
                        ? game.interactions.avg_rating.toFixed(1)
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Engagement Score */}
              <div className="pt-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Total Engagement
                  </span>
                  <div className="flex items-center gap-1 text-sm font-semibold">
                    <TrendingUp className="h-4 w-4 text-success" />
                    {game.interactions.play_count +
                      game.interactions.favorite_count +
                      game.interactions.review_count}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {games.length === 0 && (
        <Card className="p-12">
          <div className="text-center text-muted-foreground">
            <p>No games found</p>
          </div>
        </Card>
      )}

      {/* Settings Dialog */}
      <GameSettingsDialog
        game={settingsDialog.game}
        open={settingsDialog.open}
        onOpenChange={(open) => setSettingsDialog({ ...settingsDialog, open })}
        onSuccess={fetchGames}
      />
    </div>
  );
}
