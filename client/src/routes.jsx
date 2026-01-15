import { createBrowserRouter } from "react-router-dom";
import Layout from "./components/Layout";
import GamePlayground from "./pages/GamePlayground";
import Gomoku from "./pages/Gomoku";
import DrawingBoard from "./pages/DrawingBoard";
import Memory from "./pages/Memory";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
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
    ],
  },
]);
