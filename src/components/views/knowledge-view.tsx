import React, { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/types";
import { PageHeader, EmptyState } from "@/components/shared/ui";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { timeAgo } from "@/lib/format";
import {
  Plus,
  StickyNote,
  Lightbulb,
  Bookmark,
  HelpCircle,
  Link2,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { KnowledgeItem } from "@/lib/types";

const TYPE_META: Record<
  KnowledgeItem["type"],
  { label: string; icon: React.ReactNode; color: string }
> = {
  note: { label: "Note", icon: <StickyNote className="h-4 w-4" />, color: "text-cyan-800 dark:text-cyan-300" },
  concept: { label: "Concept", icon: <Lightbulb className="h-4 w-4" />, color: "text-primary" },
  bookmark: { label: "Bookmark", icon: <Bookmark className="h-4 w-4" />, color: "text-amber-800 dark:text-amber-300" },
  question: { label: "Question", icon: <HelpCircle className="h-4 w-4" />, color: "text-pink-700 dark:text-pink-300" },
  reference: { label: "Reference", icon: <Link2 className="h-4 w-4" />, color: "text-emerald-800 dark:text-emerald-300" },
};

export function KnowledgeView() {
  const { state, setState } = useStore();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [creating, setCreating] = useState(false);
  const [itemType, setItemType] = useState<KnowledgeItem["type"]>("note");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const items = useMemo(() => {
    let list = state.knowledge;
    if (typeFilter !== "all") list = list.filter((k) => k.type === typeFilter);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (k) =>
          k.title.toLowerCase().includes(q) ||
          k.content.toLowerCase().includes(q) ||
          k.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return [...list].sort((a, b) => b.updatedAt - a.updatedAt);
  }, [state.knowledge, typeFilter, query]);

  const addItem = () => {
    if (!title.trim()) return;
    setState((s) => ({
      ...s,
      knowledge: [
        {
          id: uid(),
          type: itemType,
          title: title.trim(),
          content: content.trim(),
          tags: [],
          relatedPapers: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        ...s.knowledge,
      ],
    }));
    setTitle("");
    setContent("");
    setCreating(false);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Knowledge"
        title="Knowledge base"
        description="Your personal knowledge base — notes, concepts, and references for everything you learn."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search knowledge…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-1.5">
          {(["all", "note", "concept", "bookmark", "question", "reference"] as const).map(
            (t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  typeFilter === t
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                {t}
              </button>
            )
          )}
        </div>
      </div>

      {creating && (
        <Card className="mb-6 p-5">
          <div className="mb-4 flex gap-2">
            {(Object.keys(TYPE_META) as KnowledgeItem["type"][]).map((t) => (
              <button
                key={t}
                onClick={() => setItemType(t)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                  itemType === t
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                {TYPE_META[t].icon}
                {TYPE_META[t].label}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <Input
              autoFocus
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              placeholder="Content, definition, or link…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button onClick={addItem} disabled={!title.trim()}>
              Save
            </Button>
          </div>
        </Card>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={<StickyNote className="h-8 w-8 text-muted-foreground" />}
          title="Nothing here yet"
          description="Capture notes and concepts as you learn and read."
          action={
            <Button variant="outline" onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4" /> Add item
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((k) => {
            const meta = TYPE_META[k.type];
            return (
              <Card
                key={k.id}
                className="group cursor-pointer p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <span className={cn("flex items-center gap-1.5 text-xs font-medium", meta.color)}>
                    {meta.icon}
                    {meta.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {timeAgo(k.updatedAt)}
                  </span>
                </div>
                <h3 className="mt-2 font-medium">{k.title}</h3>
                <p className="mt-1 whitespace-pre-wrap line-clamp-3 text-sm text-muted-foreground">
                  {k.content}
                </p>
                {k.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {k.tags.map((t) => (
                      <Badge key={t} variant="secondary" className="text-[10px]">
                        {t}
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
