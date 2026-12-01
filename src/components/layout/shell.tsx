import { useEffect, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { ArrowUpRight, GraduationCap, Menu, Search, Sparkles, X } from "lucide-react";
import { NAV_ITEMS, viewPath, type ViewId } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { CommandPalette } from "@/components/command/command-palette";

export function Shell({ children }: { children: ReactNode }) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { state } = useStore();
  const prefs = state.preferences;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const page = NAV_ITEMS.find((item) => viewPath(item.id) === (pathname.replace(/\/$/, "") || "/"));
  const exam = state.exams[0];
  const initial = prefs.userName.trim().charAt(0).toUpperCase() || "L";

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMenuOpen(false);
        setCmdOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function selectView(view: ViewId) {
    navigate(viewPath(view));
  }

  return (
    <Dialog.Root open={cmdOpen} onOpenChange={setCmdOpen}>
      <div
        className={cn(
          "min-h-dvh",
          prefs.background === "grid" && "bg-grid",
          prefs.background === "gradient" && "gradient-glow",
        )}
      >
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:m-3 focus:rounded-md focus:bg-card focus:p-3">
          Skip to content
        </a>

        <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 py-6 md:flex xl:w-60">
          <Brand />
          <Navigation className="mt-10" />

          {exam && (
            <Link
              to="/study"
              className="group mt-auto flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:border-primary/50"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <GraduationCap className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-muted-foreground">Study goal</span>
                <span className="block truncate text-sm font-semibold">{exam.name}</span>
              </span>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
            </Link>
          )}
        </aside>

        <div className="min-w-0 md:ml-56 xl:ml-60">
          <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur-sm">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-9">
              <div className="flex min-w-0 items-center gap-2 md:hidden">
                <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
                  <Dialog.Trigger className="grid size-11 place-items-center rounded-lg text-muted-foreground hover:bg-secondary" aria-label="Open navigation">
                    <Menu className="size-5" aria-hidden="true" />
                  </Dialog.Trigger>
                  <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
                    <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-[min(280px,85vw)] overflow-y-auto border-r bg-sidebar p-4">
                      <Dialog.Title className="sr-only">Workspace navigation</Dialog.Title>
                      <div className="flex items-center justify-between">
                        <Brand onClick={() => setMenuOpen(false)} />
                        <Dialog.Close className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary" aria-label="Close navigation">
                          <X className="size-5" aria-hidden="true" />
                        </Dialog.Close>
                      </div>
                      <Navigation className="mt-8" onSelect={() => setMenuOpen(false)} />
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>
                <Brand />
              </div>
              <div className="hidden items-center gap-2.5 text-sm md:flex">
                <span className="text-muted-foreground">Workspace</span>
                <span className="text-muted-foreground/70" aria-hidden="true">/</span>
                <span className="font-semibold">{page?.label || "Page not found"}</span>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <Dialog.Trigger
                  type="button"
                  aria-label="Search workspace"
                  aria-keyshortcuts="Meta+K Control+K"
                  className="flex size-11 items-center justify-center gap-2.5 rounded-lg border bg-background text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground sm:w-auto sm:min-w-48 sm:justify-start sm:px-3"
                >
                  <Search className="size-4 shrink-0" aria-hidden="true" />
                  <span className="hidden flex-1 text-left sm:inline">Search anything</span>
                  <kbd aria-hidden="true" className="hidden rounded border bg-card px-1.5 py-0.5 font-sans text-[11px] leading-4 sm:inline">
                    ⌘ K
                  </kbd>
                </Dialog.Trigger>
                <Link
                  to="/settings"
                  aria-label="Workspace settings"
                  className="grid size-11 place-items-center rounded-full"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-primary/12 text-sm font-semibold text-primary transition-colors hover:bg-primary/20" aria-hidden="true">
                    {initial}
                  </span>
                </Link>
              </div>
            </div>
          </header>

          <main id="main-content" tabIndex={-1} className="mx-auto min-w-0 max-w-7xl scroll-mt-20 px-4 pt-7 pb-12 sm:px-6 lg:px-9 lg:pt-9">
            {children}
          </main>
        </div>

        <CommandPalette open={cmdOpen} setOpen={setCmdOpen} setView={selectView} />
      </div>
    </Dialog.Root>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="flex w-fit items-center gap-2.5 rounded-lg md:px-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Sparkles className="size-[19px]" aria-hidden="true" />
      </span>
      <span className="font-display text-base font-bold tracking-tight sm:text-lg">Lumina Learn</span>
    </Link>
  );
}

function Navigation({ className, onSelect }: { className?: string; onSelect?: () => void }) {
  const groups = [
    { label: "Learning", items: NAV_ITEMS.slice(0, 4) },
    { label: "Tools", items: NAV_ITEMS.slice(4) },
  ];
  return (
    <nav aria-label="Workspace" className={cn("space-y-6", className)}>
      {groups.map(({ label, items }) => (
        <div key={label}>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.id}>
                <NavLink
                  to={viewPath(item.id)}
                  end
                  onClick={onSelect}
                  className={({ isActive }) =>
                    cn(
                      "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                      isActive ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                    )
                  }
                >
                  <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
