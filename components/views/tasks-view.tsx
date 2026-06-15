"use client"

import { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore } from "@/lib/store"
import type { Task } from "@/lib/types"
import { Plus, Trash2, CalendarClock } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

type Filter = "all" | "active" | "completed"

const PRIORITY_STYLES: Record<Task["priority"], string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-accent text-accent-foreground border-transparent",
  low: "bg-secondary text-secondary-foreground border-transparent",
}

function formatDue(due: string | null): { label: string; overdue: boolean } | null {
  if (!due) return null
  const date = new Date(due + "T00:00:00")
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((date.getTime() - today.getTime()) / 86400000)
  const overdue = diff < 0
  let label: string
  if (diff === 0) label = "Today"
  else if (diff === 1) label = "Tomorrow"
  else if (diff === -1) label = "Yesterday"
  else if (diff < 0) label = `${Math.abs(diff)}d overdue`
  else label = date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
  return { label, overdue }
}

export function TasksView() {
  const { data, addTask, toggleTask, removeTask } = useStore()
  const [title, setTitle] = useState("")
  const [subjectId, setSubjectId] = useState<string>("none")
  const [priority, setPriority] = useState<Task["priority"]>("medium")
  const [due, setDue] = useState("")
  const [filter, setFilter] = useState<Filter>("all")

  const handleAdd = () => {
    if (!title.trim()) {
      toast.error("Enter a task title.")
      return
    }
    addTask({
      title: title.trim(),
      subjectId: subjectId === "none" ? null : subjectId,
      priority,
      due: due || null,
    })
    setTitle("")
    setDue("")
    toast.success("Task added.")
  }

  const filtered = useMemo(() => {
    const order = { high: 0, medium: 1, low: 2 }
    return data.tasks
      .filter((t) =>
        filter === "all" ? true : filter === "active" ? !t.completed : t.completed,
      )
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1
        return order[a.priority] - order[b.priority]
      })
  }, [data.tasks, filter])

  const remaining = data.tasks.filter((t) => !t.completed).length

  return (
    <div className="flex flex-col gap-5">
      {/* Add task */}
      <Card>
        <CardContent className="flex flex-col gap-3 py-5">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Add a task or assignment…"
          />
          <div className="flex flex-wrap gap-2">
            <Select
              value={subjectId}
              onValueChange={setSubjectId}
              items={{
                none: "No subject",
                ...Object.fromEntries(data.subjects.map((s) => [s.id, s.name])),
              }}
            >
              <SelectTrigger className="w-auto min-w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No subject</SelectItem>
                {data.subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={priority}
              onValueChange={(v) => setPriority(v as Task["priority"])}
              items={{ high: "High", medium: "Medium", low: "Low" }}
            >
              <SelectTrigger className="w-auto min-w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="w-auto"
            />
            <Button className="gap-2" onClick={handleAdd}>
              <Plus className="size-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 rounded-lg bg-secondary p-1">
          {(["all", "active", "completed"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors",
                filter === f
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="text-sm text-muted-foreground">{remaining} remaining</span>
      </div>

      {/* List */}
      <div className="flex flex-col gap-2">
        {filtered.map((t) => {
          const subject = data.subjects.find((s) => s.id === t.subjectId)
          const dueInfo = formatDue(t.due)
          return (
            <Card key={t.id}>
              <CardContent className="flex items-center gap-3 py-3">
                <Checkbox
                  checked={t.completed}
                  onCheckedChange={() => toggleTask(t.id)}
                  className="shrink-0"
                  aria-label="Toggle task complete"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span
                    className={cn(
                      "truncate text-sm",
                      t.completed && "text-muted-foreground line-through",
                    )}
                  >
                    {t.title}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {subject && (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: `var(--${subject.color})` }}
                        />
                        {subject.name}
                      </span>
                    )}
                    {dueInfo && (
                      <span
                        className={cn(
                          "flex items-center gap-1 text-xs",
                          dueInfo.overdue && !t.completed
                            ? "text-destructive"
                            : "text-muted-foreground",
                        )}
                      >
                        <CalendarClock className="size-3" />
                        {dueInfo.label}
                      </span>
                    )}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={cn("shrink-0 capitalize", PRIORITY_STYLES[t.priority])}
                >
                  {t.priority}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeTask(t.id)}
                  aria-label="Delete task"
                >
                  <Trash2 className="size-4" />
                </Button>
              </CardContent>
            </Card>
          )
        })}
        {filtered.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              {filter === "completed"
                ? "No completed tasks yet."
                : "Nothing here. Add a task to get started."}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
