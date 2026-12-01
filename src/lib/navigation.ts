import {
  LayoutDashboard,
  BookOpen,
  FlaskConical,
  Library,
  BarChart3,
  Timer,
  Gamepad2,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type ViewId = "dashboard" | "study" | "research" | "knowledge" | "analytics" | "focus" | "games" | "settings";

export type NavItem = {
  id: ViewId;
  label: string;
  icon: LucideIcon;
  hint: string;
};

export const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard, hint: "What to do next" },
  { id: "study", label: "Study", icon: BookOpen, hint: "Subjects and topics" },
  { id: "research", label: "Research", icon: FlaskConical, hint: "Papers and projects" },
  { id: "knowledge", label: "Knowledge", icon: Library, hint: "Notes and concepts" },
  { id: "analytics", label: "Analytics", icon: BarChart3, hint: "Progress insights" },
  { id: "focus", label: "Focus", icon: Timer, hint: "Deep work sessions" },
  { id: "games", label: "Recovery Room", icon: Gamepad2, hint: "Controlled recreation" },
  { id: "settings", label: "Settings", icon: Settings, hint: "Workspace preferences" },
];

export function viewPath(view: ViewId) {
  return view === "dashboard" ? "/" : `/${view}`;
}
