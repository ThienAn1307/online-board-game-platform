import { createBrowserRouter } from "react-router-dom";
import GamePlayground from "./pages/GamePlayground";
import Gomoku from "./pages/Gomoku";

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
]);
