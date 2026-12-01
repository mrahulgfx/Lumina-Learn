"use client";

import React, { useState } from "react";
import { Shell, type ViewId } from "@/components/layout/shell";
import { DashboardView } from "@/components/views/dashboard-view";
import { StudyView } from "@/components/views/study-view";
import { ResearchView } from "@/components/views/research-view";
import { KnowledgeView } from "@/components/views/knowledge-view";
import { AnalyticsView } from "@/components/views/analytics-view";
import { FocusView } from "@/components/views/focus-view";
import { RecoveryView } from "@/components/views/recovery-view";
import { SettingsView } from "@/components/views/settings-view";

export function AppShell() {
  const [view, setView] = useState<ViewId>("dashboard");

  return (
    <Shell view={view} setView={setView}>
      {view === "dashboard" && <DashboardView onNavigate={setView} />}
      {view === "study" && <StudyView />}
      {view === "research" && <ResearchView />}
      {view === "knowledge" && <KnowledgeView />}
      {view === "analytics" && <AnalyticsView />}
      {view === "focus" && <FocusView />}
      {view === "games" && <RecoveryView />}
      {view === "settings" && <SettingsView />}
    </Shell>
  );
}
