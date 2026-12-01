import { Outlet, ScrollRestoration } from "react-router";
import { Shell } from "@/components/layout/shell";
import { Providers } from "@/components/providers";
import "./app/globals.css";

export function HydrateFallback() {
  return (
    <div className="grid min-h-dvh place-items-center text-sm text-muted-foreground" role="status">
      Loading Lumina Learn…
    </div>
  );
}

export default function App() {
  return (
    <Providers>
      <Shell>
        <Outlet />
      </Shell>
      <ScrollRestoration />
    </Providers>
  );
}
