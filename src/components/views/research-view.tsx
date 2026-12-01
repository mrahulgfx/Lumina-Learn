import React, { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/types";
import { PageHeader, EmptyState } from "@/components/shared/ui";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Star,
  FileText,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Paper, PaperStatus } from "@/lib/types";
import { AnimatePresence, motion } from "motion/react";

const STATUS_META: Record<PaperStatus, { label: string; dot: string }> = {
  unread: { label: "Unread", dot: "bg-muted-foreground" },
  reading: { label: "Reading", dot: "bg-amber-400" },
  read: { label: "Read", dot: "bg-emerald-400" },
  revisit: { label: "Revisit", dot: "bg-primary" },
};

export function ResearchView() {
  const { state, setState } = useStore();
  const [projectFilter, setProjectFilter] = useState("all");
  const [creatingProject, setCreatingProject] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [addingPaper, setAddingPaper] = useState<string | null>(null);
  const [paperTitle, setPaperTitle] = useState("");
  const [paperAuthors, setPaperAuthors] = useState("");
  const [paperYear, setPaperYear] = useState("2024");
  const [analyzing, setAnalyzing] = useState<Paper | null>(null);

  const projects = useMemo(
    () =>
      state.projects.filter((p) =>
        projectFilter === "all" ? true : p.id === projectFilter
      ),
    [state.projects, projectFilter]
  );

  const addProject = () => {
    if (!newProjectTitle.trim()) return;
    setState((s) => ({
      ...s,
      projects: [
        ...s.projects,
        {
          id: uid(),
          title: newProjectTitle.trim(),
          description: "",
          papers: [],
          createdAt: Date.now(),
        },
      ],
    }));
    setNewProjectTitle("");
    setCreatingProject(false);
  };

  const addPaper = (projectId: string) => {
    if (!paperTitle.trim()) return;
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              papers: [
                {
                  id: uid(),
                  title: paperTitle.trim(),
                  authors: paperAuthors || "Unknown",
                  year: Number(paperYear) || 2024,
                  abstract: "No abstract provided.",
                  tags: [],
                  status: "unread" as PaperStatus,
                  rating: 0,
                  projectId,
                  priority: "medium" as Paper["priority"],
                  addedAt: Date.now(),
                },
                ...p.papers,
              ],
            }
          : p
      ),
    }));
    setPaperTitle("");
    setPaperAuthors("");
    setAddingPaper(null);
  };

  const setPaperStatus = (projectId: string, paperId: string, status: PaperStatus) => {
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              papers: p.papers.map((pp) =>
                pp.id === paperId ? { ...pp, status } : pp
              ),
            }
          : p
      ),
    }));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Research"
        title="Research hub"
        description="Discover papers, track reading, and build your research workspace."
        actions={
          <>
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="h-9 rounded-md border border-border bg-background/50 px-3 text-sm outline-none"
            >
              <option value="all">All projects</option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <Button onClick={() => setCreatingProject(true)}>
              <Plus className="h-4 w-4" /> Project
            </Button>
          </>
        }
      />

      {creatingProject && (
        <Card className="mb-6 p-4">
          <div className="flex items-center gap-2">
            <Input
              autoFocus
              placeholder="Research project title (e.g. LLM Code Generation)"
              value={newProjectTitle}
              onChange={(e) => setNewProjectTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addProject()}
            />
            <Button onClick={addProject}>Create</Button>
            <Button variant="ghost" onClick={() => setCreatingProject(false)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {projects.length === 0 && (
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          title="No research projects"
          description="Create a project to start organizing papers around a topic."
          action={
            <Button onClick={() => setCreatingProject(true)}>
              <Plus className="h-4 w-4" /> New project
            </Button>
          }
        />
      )}

      {projects.map((project) => {
        const reading = project.papers.filter((p) => p.status === "unread" || p.status === "reading").length;
        return (
          <div key={project.id} className="mb-10">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold">{project.title}</h2>
                <p className="text-xs text-muted-foreground">
                  {project.papers.length} papers · {reading} to read
                  {project.description && ` · ${project.description}`}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setAddingPaper(project.id)}>
                <Plus className="h-4 w-4" /> Paper
              </Button>
            </div>

            {addingPaper === project.id && (
              <Card className="mb-4 p-4">
                <div className="grid gap-2 sm:grid-cols-3">
                  <Input
                    autoFocus
                    placeholder="Paper title"
                    value={paperTitle}
                    onChange={(e) => setPaperTitle(e.target.value)}
                  />
                  <Input
                    placeholder="Authors"
                    value={paperAuthors}
                    onChange={(e) => setPaperAuthors(e.target.value)}
                  />
                  <Input
                    placeholder="Year"
                    value={paperYear}
                    onChange={(e) => setPaperYear(e.target.value)}
                  />
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setAddingPaper(null)}>
                    Cancel
                  </Button>
                  <Button onClick={() => addPaper(project.id)}>Add paper</Button>
                </div>
              </Card>
            )}

            {project.papers.length === 0 ? (
              <EmptyState
                title="No papers yet"
                description="Add a paper to get started."
                action={
                  <Button variant="outline" size="sm" onClick={() => setAddingPaper(project.id)}>
                    Add paper
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {project.papers.map((paper) => (
                  <Card key={paper.id} className="p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium">{paper.title}</h3>
                          {paper.rating > 0 && (
                            <span className="flex items-center gap-1 text-xs text-amber-800 dark:text-amber-300">
                              <Star className="h-3 w-3 fill-amber-400" />
                              {paper.rating}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {paper.authors} · {paper.year}
                        </p>
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                          {paper.abstract}
                        </p>
                        {paper.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {paper.tags.map((t) => (
                              <Badge key={t} variant="secondary" className="text-[10px]">
                                {t}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          <span className={cn("h-2 w-2 rounded-full", STATUS_META[paper.status].dot)} />
                          <span className="text-xs text-muted-foreground">
                            {STATUS_META[paper.status].label}
                          </span>
                        </div>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <StatusButton
                            current={paper.status}
                            value="read"
                            onClick={() => setPaperStatus(project.id, paper.id, "read")}
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAnalyzing(paper)}
                          >
                            <Sparkles className="h-3.5 w-3.5 text-primary" /> Analyze
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <AnalysisModal paper={analyzing} onClose={() => setAnalyzing(null)} />
    </div>
  );
}

function StatusButton({
  current,
  value,
  onClick,
}: {
  current: PaperStatus;
  value: PaperStatus;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={current === value}
      className={cn(
        "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
        current === value
          ? "border-primary bg-primary/15 text-primary"
          : "border-border text-muted-foreground hover:border-primary/40"
      )}
    >
      {STATUS_META[value].label}
    </button>
  );
}

function AnalysisModal({
  paper,
  onClose,
}: {
  paper: Paper | null;
  onClose: () => void;
}) {
  const { setState } = useStore();
  const [note, setNote] = useState("");

  if (!paper) return null;
  const a = paper.analysis;

  const saveNote = () => {
    if (!note.trim()) return;
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) => ({
        ...p,
        papers: p.papers.map((pp) =>
          pp.id === paper.id
            ? {
                ...pp,
                analysis: {
                  tldr: pp.analysis?.tldr || "",
                  problem: pp.analysis?.problem || "",
                  approach: pp.analysis?.approach || "",
                  contributions: pp.analysis?.contributions || [],
                  results: pp.analysis?.results || "",
                  limitations: pp.analysis?.limitations || "",
                  userNote: note.trim(),
                } satisfies Paper["analysis"],
              }
            : pp
        ),
      })),
    }));
    setNote("");
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 12, scale: 0.97, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={{ opacity: 0, y: 12 }}
          className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-popover p-6 shadow-2xl neon-glow scrollbar-thin"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">
                Paper analysis
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold">{paper.title}</h2>
              <p className="text-xs text-muted-foreground">
                {paper.authors} · {paper.year}
              </p>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              ✕
            </button>
          </div>

          <div className="mt-6 space-y-5">
            {a ? (
              <>
                <AnalysisBlock title="TL;DR" content={a.tldr} />
                <AnalysisBlock title="The problem" content={a.problem} />
                <AnalysisBlock title="The approach" content={a.approach} />
                <div>
                  <h3 className="mb-1.5 text-sm font-semibold text-muted-foreground">
                    Key contributions
                  </h3>
                  <ul className="space-y-1.5">
                    {a.contributions.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] text-primary">
                          {i + 1}
                        </span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
                <AnalysisBlock title="Results" content={a.results} />
                <AnalysisBlock title="Limitations" content={a.limitations} />
              </>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                <Sparkles className="mx-auto mb-2 h-5 w-5 text-primary" />
                This paper hasn&apos;t been analyzed yet. AI analysis will generate a structured
                summary — it&apos;s a starting point, never an authority over your own understanding.
              </div>
            )}

            <div className="rounded-lg border border-border/70 bg-background/40 p-4">
              <h3 className="mb-2 text-sm font-semibold">Your notes</h3>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add your own note or understanding…"
                rows={3}
                className="w-full resize-none rounded-md border border-input bg-background/50 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="mt-2 flex justify-end">
                <Button size="sm" onClick={saveNote} disabled={!note.trim()}>
                  Save note
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function AnalysisBlock({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <h3 className="mb-1.5 text-sm font-semibold text-muted-foreground">{title}</h3>
      <p className="text-sm leading-relaxed">{content}</p>
    </div>
  );
}
