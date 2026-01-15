import { Link } from "react-router-dom";
import { Gamepad2, Moon, LogOut } from "lucide-react";
import { Button } from "./ui/button";

const Header = () => {
  return (
    <header className="container mx-auto mt-4 px-4">
      <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-900">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500 text-white">
            <Gamepad2 className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            NEXUSPLAY
          </span>
        </div>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-zinc-900 hover:text-green-500 dark:text-zinc-100 dark:hover:text-green-400"
          >
            Home
          </Link>
          <Link to="/library" className="text-sm font-medium text-green-500">
            Library
          </Link>
          <Link
            to="/profile"
            className="text-sm font-medium text-zinc-900 hover:text-green-500 dark:text-zinc-100 dark:hover:text-green-400"
          >
            Profile
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full">
            <Moon className="h-5 w-5" />
          </Button>
          <Button className="rounded-full bg-green-500 hover:bg-green-600 text-white px-6">
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
