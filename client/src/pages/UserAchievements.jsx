import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Lock,
  Calendar,
  Award,
  Star,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function UserAchievements() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchUserData();
    fetchAchievements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, page]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await fetch(`/api/users/${userId}`, { headers });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  };

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await fetch(
        `/api/users/${userId}/achievements?page=${page}&limit=10`,
        {
          headers,
        },
      );

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error("This user's achievements are private");
        }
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
  };

  const getAchievementIcon = (achievement) => {
    if (achievement.is_hidden) {
      return <Lock className="h-6 w-6 text-muted-foreground" />;
    }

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

  const totalPages = pagination?.totalPages || 0;
  const userName = user?.display_name || user?.username || `User ${userId}`;

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/profile/${userId}`)}
            className="shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Trophy className="h-8 w-8 text-yellow-500" />
              {userName}'s Achievements
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              View all achievements earned by this player
            </p>
          </div>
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
            <div className="flex flex-col items-center justify-center py-12">
              <Lock className="h-12 w-12 mb-3 text-muted-foreground opacity-20" />
              <p className="text-sm text-muted-foreground font-medium mb-1">
                {error}
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate(`/profile/${userId}`)}
                className="mt-4"
              >
                Back to Profile
              </Button>
            </div>
          ) : achievements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Trophy className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm">No achievements yet.</p>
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
