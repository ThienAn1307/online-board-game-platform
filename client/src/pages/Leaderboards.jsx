import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getLeaderboard,
  getFriendsScores,
  getUserScores,
  getCurrentUser,
} from "@/lib/api/leaderboards";
import { getGames } from "@/lib/api/games";
import {
  Trophy,
  Medal,
  Award,
  Users,
  User as UserIcon,
  Globe,
  ChevronDown,
  Crown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Leaderboards() {
  const [mode, setMode] = useState("system"); // system | friends | me
  const [boards, setBoards] = useState({ system: {}, friends: {}, me: {} });
  const [loadingMap, setLoadingMap] = useState({});
  const [errorMap, setErrorMap] = useState({});
  const [games, setGames] = useState([]);
  const [selected, setSelected] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState(1);

  // Fetch games from API
  useEffect(() => {
    const fetchGames = async () => {
      try {
        const data = await getGames();
        const gameList = data.game_types || [];
        setGames(gameList);
        if (gameList.length > 0 && !selected) {
          setSelected(gameList[0].type);
        }
      } catch (error) {
        console.error("Failed to load games:", error);
      }
    };
    fetchGames();
  }, [selected]);

  useEffect(() => {
    // fetch when selected, mode or page changes
    if (selected) {
      fetchLeaderboard(selected, mode, page);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, mode, page]);

  useEffect(() => {
    // load current user when component mounts (used for "me" mode)
    getCurrentUser()
      .then((u) => setCurrentUser(u))
      .catch(() => {});
  }, []);

  async function fetchLeaderboard(
    game,
    modeToFetch = "system",
    pageToFetch = 1,
  ) {
    const cacheKey = `${modeToFetch}:${game}:p${pageToFetch}`;
    const existing = boards[modeToFetch] && boards[modeToFetch][game];
    if (
      existing &&
      existing.meta &&
      existing.meta.pagination &&
      existing.meta.pagination.page === pageToFetch
    )
      return; // cached
    setLoadingMap((s) => ({ ...s, [cacheKey]: true }));
    setErrorMap((s) => ({ ...s, [cacheKey]: undefined }));
    try {
      if (modeToFetch === "system") {
        const data = await getLeaderboard(game, 10, true, pageToFetch);
        const items = data?.leaderboard || [];
        const meta = {
          self_rank: data?.self_rank ?? null,
          game_type: data?.game_type,
          pagination: data?.pagination,
        };
        setBoards((b) => ({
          ...b,
          system: { ...b.system, [game]: { items, meta } },
        }));
      } else if (modeToFetch === "friends") {
        const data = await getFriendsScores(game, 10, true, pageToFetch);
        const items = data?.scores || [];
        const meta = {
          self_rank_within_friends: data?.self_rank_within_friends ?? null,
          game_type: data?.game_type,
          pagination: data?.pagination,
        };
        setBoards((b) => ({
          ...b,
          friends: { ...b.friends, [game]: { items, meta } },
        }));
      } else if (modeToFetch === "me") {
        if (!currentUser) {
          const u = await getCurrentUser();
          setCurrentUser(u);
        }
        const uid =
          (currentUser && currentUser.id) || (await getCurrentUser())?.id;
        if (!uid) throw new Error("Not authenticated");
        const data = await getUserScores(uid, game);
        let items = data?.scores || [];
        items = items.slice().sort((a, b) => (b.score || 0) - (a.score || 0));
        const meta = { global_rank: data?.global_rank ?? null };
        setBoards((b) => ({ ...b, me: { ...b.me, [game]: { items, meta } } }));
      }
    } catch (err) {
      console.error("Error fetching leaderboard", err);
      setBoards((b) => ({
        ...b,
        [modeToFetch]: {
          ...(b[modeToFetch] || {}),
          [game]: { items: [], meta: {} },
        },
      }));
      setErrorMap((s) => ({
        ...s,
        [cacheKey]: err.message || "Failed to load leaderboard",
      }));
    } finally {
      setLoadingMap((s) => ({ ...s, [cacheKey]: false }));
    }
  }

  const dataObj = (boards[mode] && boards[mode][selected]) || {
    items: [],
    meta: {},
  };
  const entries = dataObj.items || [];
  const meta = dataObj.meta || {};
  const cacheKey = `${mode}:${selected}:p${page}`;
  const loading = !!loadingMap[cacheKey];
  const error = errorMap[cacheKey];

  // Get rank icon based on position
  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Trophy className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-700" />;
    return null;
  };

  // Get rank badge color
  const getRankBadgeColor = (rank) => {
    if (rank === 1) return "bg-yellow-500 text-white shadow-md";
    if (rank === 2) return "bg-gray-400 text-white shadow-md";
    if (rank === 3) return "bg-amber-700 text-white shadow-md";
    return "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100";
  };

  const totalPages =
    meta?.pagination?.pages ||
    Math.ceil((meta?.pagination?.total || 0) / (meta?.pagination?.limit || 10));

  const prevPage = () => setPage((p) => Math.max(1, p - 1));
  const nextPage = () => setPage((p) => Math.min(totalPages, p + 1));

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Trophy className="h-8 w-8 text-primary" />
            Leaderboards
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Compete with players around the world
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Select Game
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="min-w-36 px-3">
                {games.find((g) => g.type === selected)?.name || "Select Game"}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuRadioGroup
                value={selected}
                onValueChange={(v) => {
                  setSelected(v);
                  setPage(1);
                }}
              >
                {games.map((g) => (
                  <DropdownMenuRadioItem key={g.type} value={g.type}>
                    {g.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Mode Tabs */}
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={mode === "system" ? "default" : "ghost"}
                onClick={() => {
                  setPage(1);
                  setMode("system");
                }}
                className="gap-2"
              >
                <Globe className="h-4 w-4" />
                <span className="hidden sm:inline">Global</span>
                <span className="sm:hidden">All</span>
              </Button>
              <Button
                size="sm"
                variant={mode === "friends" ? "default" : "ghost"}
                onClick={() => {
                  setPage(1);
                  setMode("friends");
                }}
                className="gap-2"
              >
                <Users className="h-4 w-4" />
                Friends
              </Button>
              <Button
                size="sm"
                variant={mode === "me" ? "default" : "ghost"}
                onClick={() => {
                  setPage(1);
                  setMode("me");
                }}
                className="gap-2"
              >
                <UserIcon className="h-4 w-4" />
                Me
              </Button>
            </div>

            {/* User Rank Info */}
            {!loading && !error && (
              <div className="text-sm text-muted-foreground">
                {mode === "system" && meta?.self_rank !== null && (
                  <Badge variant="outline" className="gap-1">
                    <Award className="h-3 w-3" />
                    Your rank: #{meta.self_rank}
                  </Badge>
                )}
                {mode === "friends" &&
                  meta?.self_rank_within_friends !== null && (
                    <Badge variant="outline" className="gap-1">
                      <Award className="h-3 w-3" />
                      Your rank: #{meta.self_rank_within_friends}
                    </Badge>
                  )}
                {mode === "me" && meta?.global_rank !== null && (
                  <Badge variant="outline" className="gap-1">
                    <Award className="h-3 w-3" />
                    Global rank: #{meta.global_rank}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <p className="text-sm">Loading leaderboard...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-between p-4 bg-destructive/10 rounded-lg border border-destructive/20">
              <p className="text-sm text-destructive">{error}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setErrorMap((s) => ({ ...s, [cacheKey]: undefined }));
                  fetchLeaderboard(selected, mode, page);
                }}
              >
                Retry
              </Button>
            </div>
          ) : entries.length > 0 ? (
            <div className="space-y-2">
              {entries.map((entry, idx) => {
                const rank = entry.rank || (page - 1) * 10 + idx + 1;
                const isTopThree = rank <= 3;

                return (
                  <div
                    key={entry.id || idx}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-lg border transition-all",
                      isTopThree
                        ? "bg-linear-to-r from-primary/5 to-transparent border-primary/20 shadow-sm"
                        : "bg-card hover:bg-accent/50 border-border",
                    )}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      {/* Rank */}
                      <div className="flex items-center justify-center min-w-12">
                        {isTopThree ? (
                          <div className="flex flex-col items-center gap-1">
                            {getRankIcon(rank)}
                            <span
                              className={cn(
                                "text-xs font-bold px-2 py-0.5 rounded-full",
                                getRankBadgeColor(rank),
                              )}
                            >
                              #{rank}
                            </span>
                          </div>
                        ) : (
                          <div
                            className={cn(
                              "text-lg font-bold px-3 py-1 rounded-lg",
                              getRankBadgeColor(rank),
                            )}
                          >
                            {rank}
                          </div>
                        )}
                      </div>

                      {/* Avatar & User Info */}
                      <Link
                        to={`/profile/${entry.user_id}`}
                        className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity cursor-pointer"
                      >
                        {entry.user?.avatar_url ? (
                          <img
                            src={entry.user.avatar_url}
                            alt="avatar"
                            className="w-12 h-12 rounded-full object-cover border-2 border-border"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center border-2 border-border">
                            <UserIcon className="h-6 w-6 text-primary" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-base truncate">
                            {entry.user?.display_name ||
                              entry.display_name ||
                              entry.username ||
                              "Unknown"}
                          </div>
                          <div className="text-sm text-muted-foreground truncate">
                            @
                            {entry.user?.username ||
                              entry.username ||
                              "unknown"}
                          </div>
                        </div>
                      </Link>
                    </div>

                    {/* Score */}
                    <div className="text-right ml-4">
                      <div className="text-xl font-bold text-primary">
                        {entry.score.toLocaleString()}
                        <span className="text-xs font-normal text-muted-foreground ml-1">
                          {(() => {
                            switch (selected) {
                              case "gomoku5":
                              case "gomoku4":
                              case "gomoku3":
                                return "games won";
                              case "snake":
                                return "apples ate";
                              case "memory":
                                return "points";
                              case "match3":
                                return "points";
                              default:
                                return "points";
                            }
                          })()}
                        </span>
                      </div>
                      {entry.time_elapsed !== undefined && (
                        <div className="text-xs text-muted-foreground">
                          {entry.time_elapsed}s
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Trophy className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm">No entries yet. Be the first to play!</p>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="mt-6 pt-6 border-t border-border flex items-center justify-center">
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
                  onClick={prevPage}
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
                  onClick={nextPage}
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
