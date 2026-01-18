import { createBrowserRouter } from "react-router-dom";
import GamePlayground from "./pages/GamePlayground";
import Gomoku from "./pages/Gomoku";
import DrawingBoard from "./pages/DrawingBoard";
import Memory from "./pages/Memory";
import Match3 from "./pages/Match3";
import Snake from "./pages/Snake";
import AdminDashboard from "./pages/AdminDashboard";
import Leaderboards from "./pages/Leaderboards";
import Profile from "./pages/Profile";
import Friends from "./pages/Friends";
import Achievements from "./pages/Achievements";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Hello World</div>,
  },
  {
    path: "/game",
    element: <GamePlayground />,
  },
  {
    path: "gomoku",
    element: <Gomoku />,
  },
  {
    path: "drawing",
    element: <DrawingBoard />,
  },
  {
    path: "memory",
    element: <Memory />,
  },
  {
    path: "match3",
    element: <Match3 />,
  },
  {
    path: "snake",
    element: <Snake />,
  },
  {
    path: "leaderboards",
    element: <Leaderboards />,
  },
  {
    path: "profile",
    element: <Profile />,
  },
  {
    path: "friends",
    element: <Friends />,
  },
  {
    path: "achievements",
    element: <Achievements />,
  },
  {
    path: "/admin",
    element: <AdminDashboard />,
  },
]);
