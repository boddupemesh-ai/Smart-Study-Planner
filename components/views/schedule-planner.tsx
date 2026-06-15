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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore } from "@/lib/store"
import { DAYS, DAYS_SHORT } from "@/lib/types"
import { formatClock, formatMinutes, mondayIndex } from "@/lib/stats"
import { Plus, Trash2, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const START_HOUR = 6
const END_HOUR = 23
const HOUR_PX = 56

export function SchedulePlanner() {
  const { data, addBlock, removeBlock } = useStore()
  const [open, setOpen] = useState(false)
  const todayIdx = mondayIndex(new Date())

  // form state
  const [subjectId, setSubjectId] = useState(data.subjects[0]?.id ?? "")
  const [day, setDay] = useState("0")
  const [start, setStart] = useState("09:00")
  const [duration, setDuration] = useState("60")
  const [note, setNote] = useState("")

  const handleAdd = () => {
    if (!subjectId) {
      toast.error("Add a subject first in the Subjects tab.")
      return
    }
    const [h, m] = start.split(":").map(Number)
    addBlock({
      subjectId,
      day: Number(day),
      startMinutes: h * 60 + m,
      durationMinutes: Number(duration),
      note: note.trim() || undefined,
    })
    toast.success("Study block added.")
    setOpen(false)
    setNote("")
  }

  const hours = Array.from(
    { length: END_HOUR - START_HOUR + 1 },
    (_, i) => START_HOUR + i,
  )

  const totalPlanned = data.blocks.reduce((s, b) => s + b.durationMinutes, 0)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {data.blocks.length} blocks · {formatMinutes(totalPlanned)} planned this week
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
            <Plus className="size-4" /> Add Block
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New study block</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label>Subject</Label>
                <Select
                  value={subjectId}
                  onValueChange={setSubjectId}
                  items={Object.fromEntries(
                    data.subjects.map((s) => [s.id, s.name]),
                  )}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.subjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Day</Label>
                <Select
                  value={day}
                  onValueChange={setDay}
                  items={Object.fromEntries(DAYS.map((d, i) => [String(i), d]))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS.map((d, i) => (
                      <SelectItem key={d} value={String(i)}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label>Start time</Label>
                  <Input
                    type="time"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Minutes</Label>
                  <Input
                    type="number"
                    min={15}
                    step={15}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Note (optional)</Label>
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Review chapter 3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAdd}>Add block</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Calendar grid */}
      <Card className="overflow-hidden">
        <CardContent className="overflow-x-auto p-0">
          <div className="min-w-[720px]">
            {/* Day headers */}
            <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-border">
              <div />
              {DAYS_SHORT.map((d, i) => (
                <div
                  key={d}
                  className={cn(
                    "py-2 text-center text-xs font-medium",
                    i === todayIdx ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {d}
                </div>
              ))}
            </div>
            {/* Time grid */}
            <div className="grid grid-cols-[48px_repeat(7,1fr)]">
              {/* Hour labels */}
              <div>
                {hours.map((h) => (
                  <div
                    key={h}
                    className="relative border-b border-border/60 text-right"
                    style={{ height: HOUR_PX }}
                  >
                    <span className="absolute -top-2 right-1 text-[10px] text-muted-foreground">
                      {formatClock(h * 60)}
                    </span>
                  </div>
                ))}
              </div>
              {/* Day columns */}
              {DAYS.map((_, dayIdx) => (
                <div
                  key={dayIdx}
                  className={cn(
                    "relative border-l border-border/60",
                    dayIdx === todayIdx && "bg-primary/[0.03]",
                  )}
                >
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="border-b border-border/60"
                      style={{ height: HOUR_PX }}
                    />
                  ))}
                  {data.blocks
                    .filter((b) => b.day === dayIdx)
                    .map((b) => {
                      const subject = data.subjects.find(
                        (s) => s.id === b.subjectId,
                      )
                      const top =
                        ((b.startMinutes - START_HOUR * 60) / 60) * HOUR_PX
                      const height = (b.durationMinutes / 60) * HOUR_PX
                      const color = subject
                        ? `var(--${subject.color})`
                        : "var(--muted-foreground)"
                      return (
                        <div
                          key={b.id}
                          className="group absolute inset-x-1 overflow-hidden rounded-md px-2 py-1 text-[11px] leading-tight text-primary-foreground shadow-sm"
                          style={{
                            top: Math.max(0, top),
                            height: Math.max(20, height - 2),
                            backgroundColor: color,
                          }}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="font-medium truncate">
                              {subject?.name ?? "Study"}
                            </span>
                            <button
                              onClick={() => removeBlock(b.id)}
                              className="opacity-0 transition-opacity group-hover:opacity-100"
                              aria-label="Delete block"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                          {height > 38 && (
                            <span className="flex items-center gap-1 opacity-90">
                              <Clock className="size-2.5" />
                              {formatClock(b.startMinutes)}
                            </span>
                          )}
                        </div>
                      )
                    })}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
