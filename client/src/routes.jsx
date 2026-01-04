import { createBrowserRouter } from "react-router-dom";
import GamePlayground from "./pages/GamePlayground";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Hello World</div>,
  },
  {
    path: "/game",
    element: <GamePlayground />,
  },
]);
