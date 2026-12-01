import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import App, { HydrateFallback } from "./root";

const router = createBrowserRouter([
  {
    path: "/",
    Component: App,
    HydrateFallback,
    children: [
      { index: true, lazy: () => import("./routes/_index") },
      { path: "study", lazy: () => import("./routes/study") },
      { path: "research", lazy: () => import("./routes/research") },
      { path: "knowledge", lazy: () => import("./routes/knowledge") },
      { path: "analytics", lazy: () => import("./routes/analytics") },
      { path: "focus", lazy: () => import("./routes/focus") },
      { path: "games", lazy: () => import("./routes/games") },
      { path: "settings", lazy: () => import("./routes/settings") },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);
