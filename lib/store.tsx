"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import {
  type AppData,
  type Subject,
  type StudyBlock,
  type Task,
  type FocusSession,
  type PomodoroSettings,
  type Goals,
  defaultData,
} from "@/lib/types"

const STORAGE_KEY = "focusflow-data-v1"

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

type StoreContextValue = {
  data: AppData
  loaded: boolean
  // subjects
  addSubject: (s: Omit<Subject, "id">) => void
  updateSubject: (id: string, patch: Partial<Subject>) => void
  removeSubject: (id: string) => void
  // blocks
  addBlock: (b: Omit<StudyBlock, "id">) => void
  updateBlock: (id: string, patch: Partial<StudyBlock>) => void
  removeBlock: (id: string) => void
  // tasks
  addTask: (t: Omit<Task, "id" | "createdAt" | "completed">) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  toggleTask: (id: string) => void
  removeTask: (id: string) => void
  // sessions
  addSession: (s: Omit<FocusSession, "id" | "createdAt">) => void
  removeSession: (id: string) => void
  // settings
  updatePomodoro: (patch: Partial<PomodoroSettings>) => void
  updateGoals: (patch: Partial<Goals>) => void
  resetAll: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppData>
        const base = defaultData()
        setData({
          subjects: parsed.subjects ?? base.subjects,
          blocks: parsed.blocks ?? base.blocks,
          tasks: parsed.tasks ?? base.tasks,
          sessions: parsed.sessions ?? base.sessions,
          pomodoro: { ...base.pomodoro, ...parsed.pomodoro },
          goals: { ...base.goals, ...parsed.goals },
        })
      }
    } catch (err) {
      console.log("[v0] Failed to load store:", (err as Error).message)
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (err) {
      console.log("[v0] Failed to save store:", (err as Error).message)
    }
  }, [data, loaded])

  const addSubject = useCallback((s: Omit<Subject, "id">) => {
    setData((d) => ({ ...d, subjects: [...d.subjects, { ...s, id: uid() }] }))
  }, [])

  const updateSubject = useCallback((id: string, patch: Partial<Subject>) => {
    setData((d) => ({
      ...d,
      subjects: d.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }))
  }, [])

  const removeSubject = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      subjects: d.subjects.filter((s) => s.id !== id),
      blocks: d.blocks.filter((b) => b.subjectId !== id),
      tasks: d.tasks.map((t) => (t.subjectId === id ? { ...t, subjectId: null } : t)),
      sessions: d.sessions.map((se) =>
        se.subjectId === id ? { ...se, subjectId: null } : se,
      ),
    }))
  }, [])

  const addBlock = useCallback((b: Omit<StudyBlock, "id">) => {
    setData((d) => ({ ...d, blocks: [...d.blocks, { ...b, id: uid() }] }))
  }, [])

  const updateBlock = useCallback((id: string, patch: Partial<StudyBlock>) => {
    setData((d) => ({
      ...d,
      blocks: d.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }))
  }, [])

  const removeBlock = useCallback((id: string) => {
    setData((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }))
  }, [])

  const addTask = useCallback(
    (t: Omit<Task, "id" | "createdAt" | "completed">) => {
      setData((d) => ({
        ...d,
        tasks: [
          {
            ...t,
            id: uid(),
            completed: false,
            createdAt: new Date().toISOString(),
          },
          ...d.tasks,
        ],
      }))
    },
    [],
  )

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }))
  }, [])

  const toggleTask = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      ),
    }))
  }, [])

  const removeTask = useCallback((id: string) => {
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }))
  }, [])

  const addSession = useCallback((s: Omit<FocusSession, "id" | "createdAt">) => {
    setData((d) => ({
      ...d,
      sessions: [
        { ...s, id: uid(), createdAt: new Date().toISOString() },
        ...d.sessions,
      ],
    }))
  }, [])

  const removeSession = useCallback((id: string) => {
    setData((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id) }))
  }, [])

  const updatePomodoro = useCallback((patch: Partial<PomodoroSettings>) => {
    setData((d) => ({ ...d, pomodoro: { ...d.pomodoro, ...patch } }))
  }, [])

  const updateGoals = useCallback((patch: Partial<Goals>) => {
    setData((d) => ({ ...d, goals: { ...d.goals, ...patch } }))
  }, [])

  const resetAll = useCallback(() => {
    setData(defaultData())
  }, [])

  return (
    <StoreContext.Provider
      value={{
        data,
        loaded,
        addSubject,
        updateSubject,
        removeSubject,
        addBlock,
        updateBlock,
        removeBlock,
        addTask,
        updateTask,
        toggleTask,
        removeTask,
        addSession,
        removeSession,
        updatePomodoro,
        updateGoals,
        resetAll,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}
