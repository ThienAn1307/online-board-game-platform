import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const HeaderNavLink = ({ to, content }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={cn(
        "text-sm font-medium transition-colors",
        isActive
          ? "text-blue-500"
          : "text-zinc-900 hover:text-blue-500 dark:text-zinc-100 dark:hover:text-blue-400"
      )}
    >
      {content}
    </Link>
  );
};

export default HeaderNavLink;
