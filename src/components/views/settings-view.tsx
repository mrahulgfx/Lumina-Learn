"use client";

import React from "react";
import { useStore } from "@/lib/store";
import { PageHeader, Section } from "@/components/shared/ui";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Download, RotateCcw } from "lucide-react";
import type { Preferences } from "@/lib/types";

const ACCENTS: { id: Preferences["accent"]; name: string; color: string }[] = [
  { id: "violet", name: "Violet", color: "#8b5cf6" },
  { id: "cyan", name: "Cyan", color: "#22d3ee" },
  { id: "green", name: "Green", color: "#34d399" },
  { id: "orange", name: "Orange", color: "#fb923c" },
  { id: "pink", name: "Pink", color: "#f472b6" },
  { id: "blue", name: "Blue", color: "#60a5fa" },
];

export function SettingsView() {
  const { state, setPreferences, reset } = useStore();
  const p = state.preferences;

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lumina-learn-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Settings"
        description="Personalize the workspace while keeping a consistent design system."
      />

      <div className="max-w-2xl space-y-8">
        <Section title="Appearance">
          <Card className="p-5">
            <div className="space-y-6">
              <Setting label="Theme" hint="Choose how Lumina looks.">
                <div className="flex gap-1.5">
                  {(
                    ["dark", "light", "system"] as Preferences["theme"][]
                  ).map((t) => (
                    <button
                      key={t}
                      onClick={() => setPreferences({ theme: t })}
                      className={cn(
                        "rounded-md px-4 py-1.5 text-sm capitalize transition-colors",
                        p.theme === t
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </Setting>

              <Setting label="Accent color" hint="Your primary color across the app.">
                <div className="flex gap-2">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => setPreferences({ accent: a.id })}
                      title={a.name}
                      className={cn(
                        "h-8 w-8 rounded-full transition-all",
                        p.accent === a.id && "ring-2 ring-offset-2 ring-offset-background ring-foreground"
                      )}
                      style={{ backgroundColor: a.color }}
                    />
                  ))}
                </div>
              </Setting>

              <Setting label="Density" hint="Control spacing.">
                <div className="flex gap-1.5">
                  {(["comfortable", "compact"] as Preferences["density"][]).map(
                    (d) => (
                      <button
                        key={d}
                        onClick={() => setPreferences({ density: d })}
                        className={cn(
                          "rounded-md px-4 py-1.5 text-sm capitalize transition-colors",
                          p.density === d
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-secondary"
                        )}
                      >
                        {d}
                      </button>
                    )
                  )}
                </div>
              </Setting>

              <Setting label="Background" hint="Workspace backdrop.">
                <div className="flex gap-1.5">
                  {(["gradient", "solid", "grid"] as Preferences["background"][]).map(
                    (b) => (
                      <button
                        key={b}
                        onClick={() => setPreferences({ background: b })}
                        className={cn(
                          "rounded-md px-4 py-1.5 text-sm capitalize transition-colors",
                          p.background === b
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-secondary"
                        )}
                      >
                        {b}
                      </button>
                    )
                  )}
                </div>
              </Setting>

              <Toggle
                label="Animations"
                on={p.animations}
                onChange={(v) => setPreferences({ animations: v })}
              />
            </div>
          </Card>
        </Section>

        <Section title="Recovery Room">
          <Card className="p-5">
            <div className="space-y-6">
              <Setting label="Daily recreation" hint="Total free time per day.">
                <div className="flex gap-1.5">
                  {[30, 45, 60, 90].map((m) => (
                    <button
                      key={m}
                      onClick={() => setPreferences({ dailyRecreationMin: m })}
                      className={cn(
                        "rounded-md px-3 py-1.5 text-sm transition-colors",
                        p.dailyRecreationMin === m
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </Setting>

              <Setting label="Cooldown" hint="Wait time between windows.">
                <div className="flex gap-1.5">
                  {[2, 3, 4, 6].map((h) => (
                    <button
                      key={h}
                      onClick={() => setPreferences({ cooldownHours: h })}
                      className={cn(
                        "rounded-md px-3 py-1.5 text-sm transition-colors",
                        p.cooldownHours === h
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      {h}h
                    </button>
                  ))}
                </div>
              </Setting>

              <div>
                <div className="mb-2 text-sm font-medium">Controlled access</div>
                <p className="mb-3 text-xs text-muted-foreground">
                  Strict mode enforces the cooldown. Flexible mode lets you override it —
                  the choice stays with you.
                </p>
                <div className="flex gap-1.5">
                  {(["strict", "flexible"] as Preferences["recreationMode"][]).map(
                    (m) => (
                      <button
                        key={m}
                        onClick={() => setPreferences({ recreationMode: m })}
                        className={cn(
                          "rounded-md px-4 py-1.5 text-sm capitalize transition-colors",
                          p.recreationMode === m
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-secondary"
                        )}
                      >
                        {m}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </Card>
        </Section>

        <Section title="Data">
          <Card className="p-5">
            <p className="mb-4 text-sm text-muted-foreground">
              Your data belongs to you. Export a full backup or reset the workspace
              at any time — no lock-in.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={exportData}>
                <Download className="h-4 w-4" /> Export data
              </Button>
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  if (confirm("Reset all data and restore defaults?")) reset();
                }}
              >
                <RotateCcw className="h-4 w-4" /> Reset workspace
              </Button>
            </div>
          </Card>
        </Section>
      </div>
    </div>
  );
}

function Setting({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="sm:w-56">
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="text-sm font-medium">{label}</div>
      <button
        onClick={() => onChange(!on)}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          on ? "bg-primary" : "bg-secondary"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            on ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}
