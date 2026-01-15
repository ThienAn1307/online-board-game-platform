import { createBrowserRouter } from "react-router-dom";
import GamePlayground from "./pages/GamePlayground";
import Gomoku from "./pages/Gomoku";
import DrawingBoard from "./pages/DrawingBoard";
import Memory from "./pages/Memory";
import Snake from "./pages/Snake";
import GameMenu from "./pages/GameMenu";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <GameMenu />,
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
    path: "snake",
    element: <Snake />,
  },
]);
