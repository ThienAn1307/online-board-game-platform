import { Link } from "react-router-dom";
import { Gamepad2, Moon, Sun, LogOut } from "lucide-react";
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

const navLinks = [
  { to: "/", content: "Home" },
  { to: routes.messages, content: "Messages" },
  { to: routes.leaderboards, content: "Leaderboards" },
  { to: routes.friends, content: "Friends" },
];

const Header = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const { theme, setTheme } = useTheme();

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
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user.display_name}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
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
