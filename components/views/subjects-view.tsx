"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useStore } from "@/lib/store"
import { CHART_COLORS } from "@/lib/types"
import { formatMinutes, minutesPerSubject } from "@/lib/stats"
import { Plus, Trash2, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export function SubjectsView() {
  const { data, addSubject, updateSubject, removeSubject } = useStore()
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [color, setColor] = useState<string>(CHART_COLORS[0])
  const [goal, setGoal] = useState("240")

  const perSubject = minutesPerSubject(data)

  const openNew = () => {
    setEditId(null)
    setName("")
    setColor(CHART_COLORS[0])
    setGoal("240")
    setOpen(true)
  }

  const openEdit = (id: string) => {
    const s = data.subjects.find((x) => x.id === id)
    if (!s) return
    setEditId(id)
    setName(s.name)
    setColor(s.color)
    setGoal(String(s.goalMinutesPerWeek))
    setOpen(true)
  }

  const save = () => {
    if (!name.trim()) {
      toast.error("Give your subject a name.")
      return
    }
    if (editId) {
      updateSubject(editId, {
        name: name.trim(),
        color,
        goalMinutesPerWeek: Number(goal),
      })
      toast.success("Subject updated.")
    } else {
      addSubject({
        name: name.trim(),
        color,
        goalMinutesPerWeek: Number(goal),
      })
      toast.success("Subject added.")
    }
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data.subjects.length} subjects
        </p>
        <Button className="gap-2" onClick={openNew}>
          <Plus className="size-4" /> Add Subject
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.subjects.map((s) => {
          const logged =
            perSubject.find((p) => p.subject.id === s.id)?.minutes ?? 0
          const pct = Math.min(
            100,
            (logged / Math.max(1, s.goalMinutesPerWeek)) * 100,
          )
          return (
            <Card key={s.id}>
              <CardContent className="flex flex-col gap-4 py-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="size-3 rounded-full"
                      style={{ backgroundColor: `var(--${s.color})` }}
                    />
                    <span className="font-medium">{s.name}</span>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      onClick={() => openEdit(s.id)}
                      aria-label="Edit subject"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground hover:text-destructive"
                      onClick={() => {
                        removeSubject(s.id)
                        toast.success("Subject removed.")
                      }}
                      aria-label="Delete subject"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Weekly goal</span>
                    <span>
                      {formatMinutes(logged)} / {formatMinutes(s.goalMinutesPerWeek)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: `var(--${s.color})`,
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {data.subjects.length === 0 && (
          <Card className="sm:col-span-2 lg:col-span-3">
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No subjects yet. Add your first one to start planning.
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? "Edit subject" : "New subject"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-2">
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chemistry"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Color</Label>
              <div className="flex gap-2">
                {CHART_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "size-8 rounded-full ring-offset-2 ring-offset-background transition-all",
                      color === c && "ring-2 ring-ring",
                    )}
                    style={{ backgroundColor: `var(--${c})` }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Weekly goal (minutes)</Label>
              <Input
                type="number"
                min={0}
                step={30}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save}>{editId ? "Save changes" : "Add subject"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
