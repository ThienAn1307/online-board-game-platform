import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

const Layout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-2">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
