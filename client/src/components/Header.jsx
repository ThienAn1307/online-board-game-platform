import { Link } from "react-router-dom";
import {
  Gamepad2,
  Moon,
  Sun,
  LogOut,
  User,
  Shield,
  Trophy,
  Calendar,
  Star,
  Sparkles,
} from "lucide-react";
import { routes } from "@/paths";
import { useTheme } from "@/components/theme-provider";
import HeaderNav from "./HeaderNav";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const navLinks = [
  { to: routes.game, content: "Games" },
  { to: routes.messages, content: "Messages" },
  { to: routes.leaderboards, content: "Leaderboards" },
  { to: routes.friends, content: "Friends" },
];

const Header = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.is_admin === true || user.is_admin === 1;
  const [achievements, setAchievements] = useState([]);
  const [loadingAchievements, setLoadingAchievements] = useState(false);

  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setLoadingAchievements(true);
        const token = localStorage.getItem("token");
        const response = await fetch("/api/achievements?limit=10", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          // Sort by earned_at to show most recent first
          const sortedAchievements = (data.achievements || []).sort((a, b) => {
            return new Date(b.earned_at) - new Date(a.earned_at);
          });
          setAchievements(sortedAchievements);
        }
      } catch (error) {
        console.error("Failed to fetch achievements:", error);
      } finally {
        setLoadingAchievements(false);
      }
    };

    if (user.id) {
      fetchAchievements();
    }
  }, [user.id]);

  // Get achievement icon based on rarity
  const getAchievementIcon = (achievement) => {
    const rarity = achievement.rarity?.toLowerCase();
    if (rarity === "legendary") {
      return <Sparkles className="h-5 w-5 text-yellow-500" />;
    } else if (rarity === "epic") {
      return <Star className="h-5 w-5 text-purple-500" />;
    } else if (rarity === "rare") {
      return <Trophy className="h-5 w-5 text-blue-500" />;
    }
    return <Trophy className="h-5 w-5 text-primary" />;
  };

  // Get rarity badge
  const getRarityBadge = (rarity) => {
    if (!rarity) return null;

    const rarityStyles = {
      common: "bg-gray-500 text-white",
      rare: "bg-blue-500 text-white",
      epic: "bg-purple-500 text-white",
      legendary: "bg-linear-to-r from-yellow-500 to-orange-500 text-white",
    };

    return (
      <Badge
        className={cn(
          "text-[10px] px-1.5 py-0",
          rarityStyles[rarity.toLowerCase()] || "bg-gray-500 text-white",
        )}
      >
        {rarity.toUpperCase()}
      </Badge>
    );
  };

  return (
    <header className="container mx-auto mt-4 px-4">
      <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-900">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500 text-white">
            <Gamepad2 className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            WAD GAMES
          </span>
        </div>

        <HeaderNav links={navLinks} />

        <div className="flex items-center gap-4">
          {/* Achievements Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 relative">
                <Trophy className="h-4 w-4" />
                <span className="hidden sm:inline">Achievements</span>
                {achievements.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 min-w-5 px-1 text-xs"
                  >
                    {achievements.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-96 max-h-128 overflow-y-auto"
              align="end"
            >
              <DropdownMenuLabel className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  <span className="font-semibold">My Achievements</span>
                </div>
                <Badge variant="secondary" className="font-semibold">
                  {achievements.length}
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {loadingAchievements ? (
                <div className="p-8 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <p className="text-sm text-muted-foreground">
                      Loading achievements...
                    </p>
                  </div>
                </div>
              ) : achievements.length > 0 ? (
                <>
                  <div className="px-2 py-1">
                    <p className="text-xs text-muted-foreground px-2 mb-2">
                      Recent achievements
                    </p>
                    {achievements.slice(0, 5).map((achievement) => {
                      const rarity = achievement.rarity?.toLowerCase();
                      const isSpecial =
                        rarity === "legendary" || rarity === "epic";

                      return (
                        <DropdownMenuItem
                          key={achievement.id}
                          className={cn(
                            "flex items-start gap-3 p-3 mb-1 rounded-lg cursor-default",
                            isSpecial
                              ? "bg-linear-to-r from-primary/10 to-transparent hover:from-primary/15"
                              : "hover:bg-muted",
                          )}
                        >
                          <div
                            className={cn(
                              "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                              rarity === "legendary"
                                ? "bg-linear-to-br from-yellow-500/20 to-orange-500/20"
                                : rarity === "epic"
                                  ? "bg-purple-500/10"
                                  : rarity === "rare"
                                    ? "bg-blue-500/10"
                                    : "bg-primary/10",
                            )}
                          >
                            {getAchievementIcon(achievement)}
                          </div>
                          <div className="flex-1 space-y-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold leading-tight">
                                {achievement.name || achievement.title}
                              </p>
                              {getRarityBadge(achievement.rarity)}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {achievement.description}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                              {achievement.earned_at && (
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>
                                    {new Date(
                                      achievement.earned_at,
                                    ).toLocaleDateString()}
                                  </span>
                                </div>
                              )}
                              {achievement.game_type && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] h-4 px-1.5"
                                >
                                  {achievement.game_type
                                    .replace(/-/g, " ")
                                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                  <DropdownMenuSeparator />
                  <Link to="/achievements">
                    <DropdownMenuItem className="justify-center cursor-pointer text-primary font-medium py-2.5">
                      <Trophy className="h-4 w-4 mr-2" />
                      View all achievements
                    </DropdownMenuItem>
                  </Link>
                </>
              ) : (
                <div className="p-8 text-center">
                  <Trophy className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-20" />
                  <p className="text-sm text-muted-foreground font-medium mb-1">
                    No achievements yet
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Keep playing to unlock them!
                  </p>
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin Panel Button - Only show for admins */}
          {isAdmin && (
            <Link to={routes.admin}>
              <Button variant="outline" size="sm" className="gap-2">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Admin Panel</span>
              </Button>
            </Link>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-10 w-10 rounded-full"
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage
                    src={user.avatar_url || "https://github.com/shadcn.png"}
                    alt={user.display_name}
                  />
                  <AvatarFallback>
                    {user.display_name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <Link to="/profile">
                <DropdownMenuLabel className="font-normal cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 rounded-sm transition-colors">
                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.display_name}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </Link>
              <DropdownMenuSeparator />
              <Link to={routes.logout}>
                <DropdownMenuItem className="text-red-500 focus:bg-red-50 focus:text-red-600 dark:focus:bg-red-950/20 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;
