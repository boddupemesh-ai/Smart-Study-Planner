import {
  type AppData,
  type FocusSession,
  type Subject,
} from "@/lib/types"

export function formatMinutes(totalMinutes: number): string {
  const m = Math.round(totalMinutes)
  const h = Math.floor(m / 60)
  const min = m % 60
  if (h <= 0) return `${min}m`
  if (min === 0) return `${h}h`
  return `${h}h ${min}m`
}

export function formatClock(minutesFromMidnight: number): string {
  const h = Math.floor(minutesFromMidnight / 60)
  const m = minutesFromMidnight % 60
  const period = h < 12 ? "AM" : "PM"
  const displayH = h % 12 === 0 ? 12 : h % 12
  return `${displayH}:${m.toString().padStart(2, "0")} ${period}`
}

export function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

// Monday = 0 .. Sunday = 6
export function mondayIndex(d: Date): number {
  return (d.getDay() + 6) % 7
}

export function startOfWeek(d: Date): Date {
  const copy = new Date(d)
  copy.setHours(0, 0, 0, 0)
  copy.setDate(copy.getDate() - mondayIndex(copy))
  return copy
}

export function subjectColorVar(subject: Subject | undefined | null): string {
  if (!subject) return "var(--muted-foreground)"
  return `var(--${subject.color})`
}

export function findSubject(data: AppData, id: string | null): Subject | undefined {
  if (!id) return undefined
  return data.subjects.find((s) => s.id === id)
}

export function focusSessions(sessions: FocusSession[]): FocusSession[] {
  return sessions.filter((s) => s.type === "focus")
}

export function minutesOnDay(sessions: FocusSession[], key: string): number {
  return focusSessions(sessions)
    .filter((s) => s.date === key)
    .reduce((sum, s) => sum + s.minutes, 0)
}

export function minutesInRange(
  sessions: FocusSession[],
  startKey: string,
  endKey: string,
): number {
  return focusSessions(sessions)
    .filter((s) => s.date >= startKey && s.date <= endKey)
    .reduce((sum, s) => sum + s.minutes, 0)
}

// Returns total focus minutes for the last `days` days, oldest first.
export function dailyTotals(
  sessions: FocusSession[],
  days: number,
): { date: string; label: string; minutes: number }[] {
  const result: { date: string; label: string; minutes: number }[] = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = dayKey(d)
    result.push({
      date: key,
      label: d.toLocaleDateString(undefined, { weekday: "short" }),
      minutes: minutesOnDay(sessions, key),
    })
  }
  return result
}

// Current streak: consecutive days (ending today or yesterday) with any focus minutes.
export function currentStreak(sessions: FocusSession[]): number {
  const focus = focusSessions(sessions)
  if (focus.length === 0) return 0
  const set = new Set(focus.filter((s) => s.minutes > 0).map((s) => s.date))
  let streak = 0
  const cursor = new Date()
  // Allow streak to count if today has no sessions yet but yesterday did.
  if (!set.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
    if (!set.has(dayKey(cursor))) return 0
  }
  while (set.has(dayKey(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function minutesPerSubject(
  data: AppData,
): { subject: Subject; minutes: number }[] {
  return data.subjects
    .map((subject) => ({
      subject,
      minutes: focusSessions(data.sessions)
        .filter((s) => s.subjectId === subject.id)
        .reduce((sum, s) => sum + s.minutes, 0),
    }))
    .sort((a, b) => b.minutes - a.minutes)
}
