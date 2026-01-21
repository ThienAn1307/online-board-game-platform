import { useEffect, useState, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Trophy,
  Lock,
  Calendar,
  Award,
  Star,
  Sparkles,
  MoreVertical,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const fetchAchievements = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/achievements?page=${page}&limit=10`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch achievements");
      }

      const data = await response.json();
      setAchievements(data.achievements || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching achievements:", err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    // Get current user
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setCurrentUser(user);
    fetchAchievements();
  }, [fetchAchievements]);

  const getAchievementIcon = (achievement) => {
    if (achievement.is_hidden) {
      return <Lock className="h-6 w-6 text-muted-foreground" />;
    }

    // Different icons based on rarity or type
    const rarity = achievement.rarity?.toLowerCase();
    if (rarity === "legendary") {
      return <Sparkles className="h-6 w-6 text-yellow-500" />;
    } else if (rarity === "epic") {
      return <Star className="h-6 w-6 text-purple-500" />;
    } else if (rarity === "rare") {
      return <Award className="h-6 w-6 text-blue-500" />;
    }
    return <Trophy className="h-6 w-6 text-yellow-600" />;
  };

  const getRarityBadge = (rarity) => {
    if (!rarity) return null;

    const rarityStyles = {
      common: "bg-gray-500 text-white",
      rare: "bg-blue-500 text-white",
      epic: "bg-purple-500 text-white",
      legendary:
        "bg-linear-to-r from-yellow-500 to-orange-500 text-white shadow-md",
    };

    return (
      <Badge
        className={cn(
          "text-xs font-semibold",
          rarityStyles[rarity.toLowerCase()] || "bg-gray-500 text-white",
        )}
      >
        {rarity.toUpperCase()}
      </Badge>
    );
  };

  const toggleAchievementPrivacy = async (achievement) => {
    try {
      const token = localStorage.getItem("token");
      const isHiding = !achievement.is_hidden;
      const url = `/api/users/${currentUser.id}/achievements/${achievement.id}/hidden`;

      const response = await fetch(url, {
        method: isHiding ? "POST" : "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(
          `Failed to ${isHiding ? "hide" : "unhide"} achievement`,
        );
      }

      // Update local state
      setAchievements((prev) =>
        prev.map((ach) =>
          ach.id === achievement.id ? { ...ach, is_hidden: isHiding } : ach,
        ),
      );

      toast.success(
        isHiding
          ? "Achievement hidden from others"
          : "Achievement is now visible to others",
      );
    } catch (err) {
      console.error("Error toggling achievement privacy:", err);
      toast.error(err.message || "Failed to update achievement privacy");
    }
  };

  const totalPages = pagination?.totalPages || 0;

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Trophy className="h-8 w-8 text-yellow-500" />
            My Achievements
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your gaming accomplishments and milestones
          </p>
        </div>
        {pagination && (
          <Badge variant="outline" className="text-base px-4 py-2">
            {pagination.total} Total
          </Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold">
              All Achievements
            </CardTitle>
            {!loading && achievements.length > 0 && (
              <div className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <p className="text-sm">Loading achievements...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-between p-4 bg-destructive/10 rounded-lg border border-destructive/20">
              <p className="text-sm text-destructive">Error: {error}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => fetchAchievements()}
              >
                Retry
              </Button>
            </div>
          ) : achievements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Trophy className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm">
                No achievements yet. Keep playing to unlock them!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {achievements.map((achievement, idx) => {
                const isLegendary =
                  achievement.rarity?.toLowerCase() === "legendary";
                const isEpic = achievement.rarity?.toLowerCase() === "epic";
                const isSpecial = isLegendary || isEpic;

                return (
                  <div
                    key={achievement.id || idx}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-lg border transition-all",
                      achievement.is_hidden
                        ? "bg-muted/30 opacity-60 border-border"
                        : isSpecial
                          ? "bg-linear-to-r from-primary/10 to-transparent border-primary/30 shadow-sm"
                          : "bg-card hover:bg-accent/50 border-border",
                    )}
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        "flex h-16 w-16 shrink-0 items-center justify-center rounded-lg",
                        achievement.is_hidden
                          ? "bg-muted"
                          : isLegendary
                            ? "bg-linear-to-br from-yellow-500/20 to-orange-500/20"
                            : isEpic
                              ? "bg-purple-500/10"
                              : "bg-primary/10",
                      )}
                    >
                      {getAchievementIcon(achievement)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-bold text-lg">
                              {achievement.title || achievement.name}
                            </h3>
                            {getRarityBadge(achievement.rarity)}
                          </div>
                          {achievement.description && (
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {achievement.description}
                            </p>
                          )}
                        </div>

                        {/* Privacy Toggle Dropdown */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="shrink-0"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                toggleAchievementPrivacy(achievement)
                              }
                              className="cursor-pointer"
                            >
                              {achievement.is_hidden ? (
                                <>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Show to others
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-4 w-4 mr-2" />
                                  Hide from others
                                </>
                              )}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Metadata Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-border/50">
                        {/* Earned Date */}
                        {achievement.earned_at && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs text-muted-foreground">
                                Earned
                              </div>
                              <div className="text-sm font-medium truncate">
                                {new Date(
                                  achievement.earned_at,
                                ).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Game Type */}
                        {achievement.game_type && (
                          <div className="flex items-center gap-2">
                            <Trophy className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs text-muted-foreground">
                                Game
                              </div>
                              <div className="text-sm font-medium truncate">
                                {achievement.game_type
                                  .replace(/-/g, " ")
                                  .replace(/\b\w/g, (l) => l.toUpperCase())}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Achievement Type/Category */}
                        {achievement.type && (
                          <div className="flex items-center gap-2">
                            <Award className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs text-muted-foreground">
                                Type
                              </div>
                              <div className="text-sm font-medium truncate capitalize">
                                {achievement.type}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Hidden Status */}
                        {achievement.is_hidden && (
                          <div className="flex items-center gap-2">
                            <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs text-muted-foreground">
                                Status
                              </div>
                              <div className="text-sm font-medium">Hidden</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {pagination && totalPages > 1 && (
            <div className="flex items-center justify-center pt-6 mt-6 border-t border-border">
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setPage(1)}
                  disabled={page === 1}
                >
                  «
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1}
                >
                  ‹
                </Button>

                {/* Page numbers */}
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={page === pageNum ? "default" : "outline"}
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}

                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages}
                >
                  ›
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setPage(totalPages)}
                  disabled={page >= totalPages}
                >
                  »
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
