import { Fragment, useMemo, useState, type KeyboardEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useStore } from "@/lib/store";
import { NAV_ITEMS, type ViewId } from "@/lib/navigation";
import { Search, CornerDownLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Result = {
  id: string;
  group: string;
  label: string;
  sublabel?: string;
  view: ViewId;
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
        view: n.id,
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

  function select(result: Result) {
    setView(result.view);
    setOpen(false);
  }

  function onSearchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index + step + results.length) % results.length);
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      select(results[active]);
    }
  }

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm" />
      <Dialog.Content
        aria-describedby={undefined}
        className="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl"
      >
        <Dialog.Title className="sr-only">Search workspace</Dialog.Title>
        <div className="flex items-center gap-3 border-b border-border px-4 py-2">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            aria-label="Search everything"
            onKeyDown={onSearchKey}
            placeholder="Search everything…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Dialog.Close className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary" aria-label="Close search">
            <X className="size-4" aria-hidden="true" />
          </Dialog.Close>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2 scrollbar-thin">
          {results.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground" role="status">
              No results for “{query}”
            </div>
          )}
          {results.map((r, i) => {
            const showGroup = r.group !== results[i - 1]?.group;
            return (
              <Fragment key={r.id}>
                {showGroup && (
                  <div className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {r.group}
                  </div>
                )}
                <button
                  onMouseEnter={() => setActive(i)}
                  type="button"
                  onClick={() => select(r)}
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
                    <CornerDownLeft className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  )}
                </button>
              </Fragment>
            );
          })}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
