import { createBrowserRouter, redirect } from "react-router-dom";
import Layout from "./components/Layout";
import Gomoku from "./pages/Gomoku";
import DrawingBoard from "./pages/DrawingBoard";
import Memory from "./pages/Memory";
import Match3 from "./pages/Match3";
import Snake from "./pages/Snake";
import GameMenu from "./pages/GameMenu";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import GameManagement from "./pages/admin/GameManagement";
import ReviewManagement from "./pages/admin/ReviewManagement";
import SystemSettings from "./pages/admin/SystemSettings";
import Leaderboards from "./pages/Leaderboards";
import Profile from "./pages/Profile";
import Friends from "./pages/Friends";
import Achievements from "./pages/Achievements";
import UserAchievements from "./pages/UserAchievements";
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
        element: <Layout />,
        children: [
          {
            index: true,
            element: <Leaderboards />,
          },
        ],
      },
      {
        path: "profile",
        element: <Layout />,
        children: [
          {
            index: true,
            element: <Profile />,
          },
          {
            path: ":userId",
            element: <Profile />,
          },
          {
            path: ":userId/achievements",
            element: <UserAchievements />,
          },
        ],
      },
      {
        path: "friends",
        element: <Layout />,
        children: [
          {
            index: true,
            element: <Friends />,
          },
        ],
      },
      {
        path: "achievements",
        element: <Layout />,
        children: [
          {
            index: true,
            element: <Achievements />,
          },
        ],
      },
      {
        path: routes.messages,
        element: <Layout />,
        children: [
          {
            index: true,
            element: <Messages />,
          },
        ],
      },
      {
        path: routes.admin,
        element: <AdminLayout />,
        loader: requireAdmin,
        children: [
          {
            index: true,
            element: <AdminDashboard />,
          },
          {
            path: "users",
            element: <UserManagement />,
          },
          {
            path: "games",
            element: <GameManagement />,
          },
          {
            path: "reviews",
            element: <ReviewManagement />,
          },
          {
            path: "settings",
            element: <SystemSettings />,
          },
        ],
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
    path: "*",
    loader: () => redirect(routes.game),
  },
]);
