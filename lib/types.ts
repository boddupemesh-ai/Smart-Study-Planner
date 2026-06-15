export type Subject = {
  id: string
  name: string
  color: string // chart token key: chart-1..chart-5
  goalMinutesPerWeek: number
}

export type StudyBlock = {
  id: string
  subjectId: string
  day: number // 0 = Monday ... 6 = Sunday
  startMinutes: number // minutes from 00:00
  durationMinutes: number
  note?: string
}

export type Task = {
  id: string
  title: string
  subjectId: string | null
  due: string | null // ISO date string
  priority: "low" | "medium" | "high"
  completed: boolean
  createdAt: string
}

export type FocusSession = {
  id: string
  subjectId: string | null
  date: string // ISO date string (day)
  minutes: number
  type: "focus" | "break"
  createdAt: string
}

export type PomodoroSettings = {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  roundsBeforeLongBreak: number
  autoStartNext: boolean
  soundEnabled: boolean
}

export type Goals = {
  dailyMinutes: number
  weeklyMinutes: number
}

export type AppData = {
  subjects: Subject[]
  blocks: StudyBlock[]
  tasks: Task[]
  sessions: FocusSession[]
  pomodoro: PomodoroSettings
  goals: Goals
}

export const CHART_COLORS = [
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
] as const

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const

export const DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const

export function defaultData(): AppData {
  return {
    subjects: [
      { id: "s1", name: "Mathematics", color: "chart-1", goalMinutesPerWeek: 300 },
      { id: "s2", name: "Biology", color: "chart-4", goalMinutesPerWeek: 240 },
      { id: "s3", name: "History", color: "chart-3", goalMinutesPerWeek: 180 },
    ],
    blocks: [
      { id: "b1", subjectId: "s1", day: 0, startMinutes: 9 * 60, durationMinutes: 90 },
      { id: "b2", subjectId: "s2", day: 0, startMinutes: 14 * 60, durationMinutes: 60 },
      { id: "b3", subjectId: "s3", day: 2, startMinutes: 10 * 60, durationMinutes: 60 },
      { id: "b4", subjectId: "s1", day: 3, startMinutes: 16 * 60, durationMinutes: 75 },
    ],
    tasks: [
      {
        id: "t1",
        title: "Finish calculus problem set",
        subjectId: "s1",
        due: null,
        priority: "high",
        completed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "t2",
        title: "Read chapter 4 on cells",
        subjectId: "s2",
        due: null,
        priority: "medium",
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ],
    sessions: [],
    pomodoro: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      roundsBeforeLongBreak: 4,
      autoStartNext: false,
      soundEnabled: true,
    },
    goals: {
      dailyMinutes: 120,
      weeklyMinutes: 600,
    },
  }
}
