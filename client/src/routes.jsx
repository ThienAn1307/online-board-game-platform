import { createBrowserRouter, redirect } from "react-router-dom";
import Layout from "./components/Layout";
import Gomoku from "./pages/Gomoku";
import DrawingBoard from "./pages/DrawingBoard";
import Memory from "./pages/Memory";
import Match3 from "./pages/Match3";
import Snake from "./pages/Snake";
import GameMenu from "./pages/GameMenu";
import AdminDashboard from "./pages/AdminDashboard";

import Login from "./pages/Login";
import Register from "./pages/Register";

export const routes = {
  root: "/",

  game: "/game",
  gomoku: "/game/gomoku",
  drawing: "/game/drawing",
  memory: "/game/memory",
  match3: "/game/match3",
  snake: "/game/snake",

  login: "/auth/login",
  register: "/auth/register",

  admin: "/admin",
};

const requireAuth = () => {
  if (!localStorage.getItem("token")) {
    return redirect(routes.login);
  }
  return null;
};

const requireAdmin = () => {
  const auth = requireAuth();
  if (auth) return auth;

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (!user.is_admin) {
    // Redirect non-admins to game menu
    return redirect(routes.game);
  }
  return null;
};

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
]);
