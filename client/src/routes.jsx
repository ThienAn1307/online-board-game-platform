import { createBrowserRouter } from "react-router-dom";
import GamePlayground from "./pages/GamePlayground";
import Gomoku from "./pages/Gomoku";
import DrawingBoard from "./pages/DrawingBoard";
import Memory from "./pages/Memory";
import Snake from "./pages/Snake";
import GameMenu from "./pages/GameMenu";
import AdminDashboard from "./pages/AdminDashboard";

export const routes = {
  root: "/",

  game: "/game",
  gomoku: "/game/gomoku",
  drawing: "/game/drawing",
  memory: "/game/memory",
  snake: "/game/snake",
};

export const router = createBrowserRouter([
  {
    path: routes.root,
  },
  {
    path: routes.game,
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
    path: "/admin",
    element: <AdminDashboard />,
  },
]);
