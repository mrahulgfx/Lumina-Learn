"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { NAV_ITEMS } from "@/lib/navigation";
import { Search, CornerDownLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewId } from "@/components/layout/shell";

type Result = {
  id: string;
  group: string;
  label: string;
  sublabel?: string;
  view?: ViewId;
  action?: () => void;
};

export function CommandPalette({
  open,
  setOpen,
  setView,
}: {
  open: boolean;
  setOpen: (o: boolean) => void;
  setView: (v: ViewId) => void;
}) {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [lastOpen, setLastOpen] = useState(open);

  // Reset search state when the palette opens (adjusted during render per
  // React's recommended pattern, rather than from an effect).
  if (lastOpen !== open) {
    setLastOpen(open);
    if (open) {
      setQuery("");
      setActive(0);
    }
  }

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    const list: Result[] = [];

    NAV_ITEMS.forEach((n) => {
      list.push({
        id: `nav-${n.id}`,
        group: "Navigate",
        label: n.label,
        sublabel: n.hint,
        view: n.id as ViewId,
      });
    });

    state.subjects.forEach((s) =>
      s.topics.forEach((t) => {
        list.push({
          id: `t-${t.id}`,
          group: "Topics",
          label: t.name,
          sublabel: s.name,
          view: "study",
        });
      })
    );

    state.projects.forEach((p) =>
      p.papers.forEach((pp) => {
        list.push({
          id: `p-${pp.id}`,
          group: "Papers",
          label: pp.title,
          sublabel: pp.authors,
          view: "research",
        });
      })
    );

    state.knowledge.forEach((k) => {
      list.push({
        id: `k-${k.id}`,
        group: "Knowledge",
        label: k.title,
        sublabel: k.type,
        view: "knowledge",
      });
    });

    state.revisions.forEach((r) => {
      const topic = state.subjects
        .flatMap((s) => s.topics)
        .find((t) => t.id === r.topicId);
      if (topic)
        list.push({
          id: `rev-${r.id}`,
          group: "Revision",
          label: topic.name,
          sublabel: "Review due",
          view: "study",
        });
    });

    if (!q) return list.slice(0, 8);
    const filtered = list.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        (r.sublabel || "").toLowerCase().includes(q)
    );
    return filtered.slice(0, 12);
  }, [state, query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => (a + 1) % results.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => (a - 1 + results.length) % results.length);
      } else if (e.key === "Enter") {
        const r = results[active];
        if (r?.view) {
          setView(r.view);
          setOpen(false);
        }
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, active, setView, setOpen]);

  if (!open) return null;

  let lastGroup = "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl neon-glow"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            placeholder="Search everything…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border bg-secondary px-1.5 text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2 scrollbar-thin">
          {results.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No results for “{query}”
            </div>
          )}
          {results.map((r, i) => {
            const showGroup = r.group !== lastGroup;
            lastGroup = r.group;
            return (
              <React.Fragment key={r.id}>
                {showGroup && (
                  <div className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {r.group}
                  </div>
                )}
                <button
                  onMouseEnter={() => setActive(i)}
                  onClick={() => {
                    if (r.view) {
                      setView(r.view);
                      setOpen(false);
                    }
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    active === i ? "bg-primary/15 text-foreground" : "text-foreground"
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">{r.label}</div>
                    {r.sublabel && (
                      <div className="truncate text-xs text-muted-foreground">
                        {r.sublabel}
                      </div>
                    )}
                  </div>
                  {active === i && (
                    <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-primary" />
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
