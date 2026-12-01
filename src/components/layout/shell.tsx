"use client";

import React, { useEffect, useState } from "react";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { Sparkles, Settings, Gamepad2 } from "lucide-react";
import { CommandPalette } from "@/components/command/command-palette";

export type ViewId =
  | "dashboard"
  | "study"
  | "research"
  | "knowledge"
  | "analytics"
  | "focus"
  | "games"
  | "settings";

export function Shell({
  children,
  view,
  setView,
}: {
  children: React.ReactNode;
  view: ViewId;
  setView: (v: ViewId) => void;
}) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const { state } = useStore();
  const prefs = state.preferences;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const bg =
    prefs.background === "solid"
      ? "bg-background"
      : prefs.background === "grid"
      ? "bg-grid"
      : "gradient-glow";

  return (
    <div className={cn("flex min-h-screen min-w-0", bg)}>
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar/80 px-3 py-5 backdrop-blur-md md:flex">
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary neon-glow">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-[15px] font-semibold tracking-tight">
              Lumina
            </div>
            <div className="text-[11px] text-muted-foreground">Learn</div>
          </div>
        </div>

        <button
          onClick={() => setCmdOpen(true)}
          className="mb-5 flex items-center gap-2 rounded-md border border-sidebar-border bg-background/40 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <span className="flex-1 text-left">Search…</span>
          <kbd className="rounded border border-sidebar-border bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id as ViewId)}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
                  active
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] transition-colors",
                    active
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span className="font-medium">{item.label}</span>
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => setView("settings")}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
            view === "settings"
              ? "bg-primary/15 text-foreground"
              : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          )}
        >
          <Settings className="h-[18px] w-[18px]" />
          <span className="font-medium">Settings</span>
        </button>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar/90 px-4 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display font-semibold">Lumina</span>
        </div>
        <button
          onClick={() => setCmdOpen(true)}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-sidebar-border text-sm"
        >
          🔍
        </button>
      </div>

      {/* Main content */}
      <main className="min-h-screen min-w-0 flex-1 pt-14 md:ml-60 md:pt-0">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-10 md:py-9">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-sidebar-border bg-sidebar/95 px-2 py-2 backdrop-blur-md md:hidden">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewId)}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px]",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label.split(" ")[0]}
            </button>
          );
        })}
        <button
          onClick={() => setView("games")}
          className="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] text-muted-foreground"
        >
          <Gamepad2 className="h-5 w-5" />
          Games
        </button>
      </nav>

      <CommandPalette open={cmdOpen} setOpen={setCmdOpen} setView={setView} />

      {/* bottom padding for mobile nav spacing */}
      <div className="h-16 md:hidden" />
    </div>
  );
}
