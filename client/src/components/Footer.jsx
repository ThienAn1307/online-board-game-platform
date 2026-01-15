import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="container mx-auto mt-auto px-4 pb-4">
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-800 md:flex-row md:px-8">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Created for CSC13008 - Web Application Development - fit@hcmus
        </p>

        <div className="flex items-center gap-6">
          <Link
            to="/support"
            className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Support
          </Link>
          <Link
            to="/privacy"
            className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Privacy Policy
          </Link>
          <Link
            to="/terms"
            className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
