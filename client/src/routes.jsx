import { createBrowserRouter, redirect } from "react-router-dom";
import Layout from "./components/Layout";
import Gomoku from "./pages/Gomoku";
import DrawingBoard from "./pages/DrawingBoard";
import Memory from "./pages/Memory";
import Match3 from "./pages/Match3";
import Snake from "./pages/Snake";
import GameMenu from "./pages/GameMenu";
import AdminDashboard from "./pages/AdminDashboard";
import Leaderboards from "./pages/Leaderboards";
import Profile from "./pages/Profile";
import Friends from "./pages/Friends";
import Achievements from "./pages/Achievements";
import Messages from "./pages/Messages";

import Login from "./pages/Login";
import Register from "./pages/Register";

import { requireAuth, requireAdmin, logoutLoader } from "./loaders";
import { routes } from "./paths";

export { routes };

export const router = createBrowserRouter([
  {
    path: routes.root,
    id: "root",
    loader: requireAuth,
    children: [
      {
        index: true,
        loader: () => redirect(routes.game),
      },
      {
        path: routes.game,
        element: <Layout />,
        children: [
          {
            index: true,
            element: <GameMenu />,
          },
          {
            path: routes.gomoku,
            element: <Gomoku />,
          },
          {
            path: routes.drawing,
            element: <DrawingBoard />,
          },
          {
            path: routes.match3,
            element: <Match3 />,
          },
          {
            path: routes.memory,
            element: <Memory />,
          },
          {
            path: routes.snake,
            element: <Snake />,
          },
        ],
      },
      {
        path: "leaderboards",
        element: <Leaderboards />,
      },
      {
        path: routes.messages,
        element: <Messages />,
      },
      {
        path: routes.admin,
        element: <AdminDashboard />,
        loader: requireAdmin,
      },
    ],
  },
  {
    path: routes.login,
    element: <Login />,
  },
  {
    path: routes.register,
    element: <Register />,
  },
  {
    path: routes.logout,
    loader: logoutLoader,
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
    path: "*",
    loader: () => redirect(routes.game),
  },
]);
