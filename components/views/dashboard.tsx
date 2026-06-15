"use client"

import { useMemo } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Tooltip,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import type { View } from "@/components/side-nav"
import {
  currentStreak,
  dailyTotals,
  dayKey,
  formatMinutes,
  minutesInRange,
  minutesOnDay,
  minutesPerSubject,
  startOfWeek,
} from "@/lib/stats"
import { Flame, Clock, Target, ListChecks, Play, ArrowRight } from "lucide-react"

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: typeof Clock
  label: string
  value: string
  sub?: string
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-2xl font-semibold leading-tight">{value}</span>
          <span className="text-xs text-muted-foreground">{label}</span>
          {sub && <span className="text-xs text-muted-foreground/80">{sub}</span>}
        </div>
      </CardContent>
    </Card>
  )
}

export function Dashboard({ onNavigate }: { onNavigate: (v: View) => void }) {
  const { data } = useStore()

  const todayKey = dayKey(new Date())
  const todayMinutes = minutesOnDay(data.sessions, todayKey)
  const streak = currentStreak(data.sessions)

  const weekStart = startOfWeek(new Date())
  const weekStartKey = dayKey(weekStart)
  const weekMinutes = minutesInRange(data.sessions, weekStartKey, todayKey)

  const openTasks = data.tasks.filter((t) => !t.completed).length

  const weekData = useMemo(() => dailyTotals(data.sessions, 7), [data.sessions])
  const subjectData = useMemo(
    () =>
      minutesPerSubject(data)
        .filter((s) => s.minutes > 0)
        .map((s) => ({
          name: s.subject.name,
          value: s.minutes,
          color: `var(--${s.subject.color})`,
        })),
    [data],
  )

  const dailyGoalPct = Math.min(
    100,
    Math.round((todayMinutes / Math.max(1, data.goals.dailyMinutes)) * 100),
  )
  const weeklyGoalPct = Math.min(
    100,
    Math.round((weekMinutes / Math.max(1, data.goals.weeklyMinutes)) * 100),
  )

  const hasSessions = data.sessions.some((s) => s.type === "focus")

  const upcoming = data.tasks
    .filter((t) => !t.completed && t.due)
    .sort((a, b) => (a.due! < b.due! ? -1 : 1))
    .slice(0, 4)

  return (
    <div className="flex flex-col gap-6">
      {/* Quick start banner */}
      <Card className="border-primary/20 bg-primary/[0.04]">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <h2 className="text-lg font-semibold">Ready to focus?</h2>
            <p className="text-sm text-muted-foreground">
              Start a Pomodoro session and keep your streak alive.
            </p>
          </div>
          <Button className="gap-2" onClick={() => onNavigate("timer")}>
            <Play className="size-4" /> Start focus session
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Clock}
          label="Focused today"
          value={formatMinutes(todayMinutes)}
          sub={`Goal: ${formatMinutes(data.goals.dailyMinutes)}`}
        />
        <StatCard
          icon={Flame}
          label="Day streak"
          value={`${streak}`}
          sub={streak > 0 ? "Keep it going!" : "Study today to start"}
        />
        <StatCard
          icon={Target}
          label="This week"
          value={formatMinutes(weekMinutes)}
          sub={`Goal: ${formatMinutes(data.goals.weeklyMinutes)}`}
        />
        <StatCard
          icon={ListChecks}
          label="Open tasks"
          value={`${openTasks}`}
          sub={`${data.tasks.length} total`}
        />
      </div>

      {/* Goal progress */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex flex-col gap-2 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Daily goal</span>
              <span className="text-muted-foreground">{dailyGoalPct}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-2 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Weekly goal</span>
              <span className="text-muted-foreground">{weeklyGoalPct}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${weeklyGoalPct}%`,
                  backgroundColor: "var(--chart-2)",
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Last 7 days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="var(--muted-foreground)"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="var(--muted-foreground)"
                    tickFormatter={(v) => `${Math.round(v / 60)}h`}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "var(--popover-foreground)",
                    }}
                    formatter={(v: number) => [formatMinutes(v), "Focused"]}
                  />
                  <Bar dataKey="minutes" radius={[6, 6, 0, 0]} fill="var(--primary)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">By subject</CardTitle>
          </CardHeader>
          <CardContent>
            {subjectData.length > 0 ? (
              <div className="flex flex-col items-center gap-4">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={subjectData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={2}
                        stroke="none"
                      >
                        {subjectData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                          color: "var(--popover-foreground)",
                        }}
                        formatter={(v: number) => formatMinutes(v)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex w-full flex-col gap-2">
                  {subjectData.map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: s.color }}
                        />
                        {s.name}
                      </span>
                      <span className="text-muted-foreground">
                        {formatMinutes(s.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-44 items-center justify-center text-center text-sm text-muted-foreground">
                Complete a focus session to see your subject breakdown.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming tasks */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Upcoming tasks</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-muted-foreground"
            onClick={() => onNavigate("tasks")}
          >
            View all <ArrowRight className="size-3.5" />
          </Button>
        </CardHeader>
        <CardContent>
          {upcoming.length > 0 ? (
            <div className="flex flex-col gap-2">
              {upcoming.map((t) => {
                const subject = data.subjects.find((s) => s.id === t.subjectId)
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      {subject && (
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: `var(--${subject.color})` }}
                        />
                      )}
                      <span className="text-sm">{t.title}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(t.due! + "T00:00:00").toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              {hasSessions
                ? "No tasks with due dates. Nice and clear!"
                : "Add tasks with due dates to see them here."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
