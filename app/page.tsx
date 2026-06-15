"use client"

import { useState } from "react"
import { SideNav, type View } from "@/components/side-nav"
import { useStore } from "@/lib/store"
import { Dashboard } from "@/components/views/dashboard"
import { FocusTimer } from "@/components/views/focus-timer"
import { SchedulePlanner } from "@/components/views/schedule-planner"
import { TasksView } from "@/components/views/tasks-view"
import { SubjectsView } from "@/components/views/subjects-view"
import { SettingsView } from "@/components/views/settings-view"

const TITLES: Record<View, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Your study progress at a glance",
  },
  timer: { title: "Focus Timer", subtitle: "Stay focused with the Pomodoro technique" },
  schedule: { title: "Weekly Schedule", subtitle: "Plan your study blocks for the week" },
  tasks: { title: "Tasks", subtitle: "Keep track of assignments and to-dos" },
  subjects: { title: "Subjects", subtitle: "Organize your courses and weekly goals" },
  settings: { title: "Settings", subtitle: "Timer, goals, and data preferences" },
}

export default function Page() {
  const [view, setView] = useState<View>("dashboard")
  const { loaded } = useStore()
  const meta = TITLES[view]

  return (
    <div className="flex min-h-screen bg-background">
      <SideNav view={view} onChange={setView} />
      <main className="flex-1 pb-20 md:pb-0">
        <header className="sticky top-0 z-30 border-b border-border bg-background/80 px-5 py-4 backdrop-blur md:px-8">
          <h1 className="text-balance text-xl font-semibold tracking-tight md:text-2xl">
            {meta.title}
          </h1>
          <p className="text-sm text-muted-foreground">{meta.subtitle}</p>
        </header>
        <div className="mx-auto max-w-6xl px-5 py-6 md:px-8 md:py-8">
          {!loaded ? (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
              Loading your study data…
            </div>
          ) : (
            <>
              {view === "dashboard" && <Dashboard onNavigate={setView} />}
              {view === "timer" && <FocusTimer />}
              {view === "schedule" && <SchedulePlanner />}
              {view === "tasks" && <TasksView />}
              {view === "subjects" && <SubjectsView />}
              {view === "settings" && <SettingsView />}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
