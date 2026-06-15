"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useStore } from "@/lib/store"
import { dayKey, formatMinutes, minutesOnDay } from "@/lib/stats"
import { cn } from "@/lib/utils"
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain } from "lucide-react"
import { toast } from "sonner"

type Phase = "focus" | "shortBreak" | "longBreak"

const PHASE_LABEL: Record<Phase, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

function beep() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = "sine"
    osc.frequency.value = 660
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6)
    osc.start()
    osc.stop(ctx.currentTime + 0.6)
  } catch {
    /* ignore audio errors */
  }
}

export function FocusTimer() {
  const { data, addSession } = useStore()
  const { pomodoro } = data

  const phaseDuration = useCallback(
    (phase: Phase) => {
      if (phase === "focus") return pomodoro.focusMinutes * 60
      if (phase === "shortBreak") return pomodoro.shortBreakMinutes * 60
      return pomodoro.longBreakMinutes * 60
    },
    [pomodoro],
  )

  const [phase, setPhase] = useState<Phase>("focus")
  const [secondsLeft, setSecondsLeft] = useState(pomodoro.focusMinutes * 60)
  const [running, setRunning] = useState(false)
  const [completedFocus, setCompletedFocus] = useState(0)
  const [subjectId, setSubjectId] = useState<string | null>(
    data.subjects[0]?.id ?? null,
  )
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Reset time when settings change while idle.
  useEffect(() => {
    if (!running) {
      setSecondsLeft(phaseDuration(phase))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pomodoro.focusMinutes, pomodoro.shortBreakMinutes, pomodoro.longBreakMinutes])

  const totalSeconds = phaseDuration(phase)
  const progress = 1 - secondsLeft / totalSeconds

  const handlePhaseComplete = useCallback(() => {
    if (pomodoro.soundEnabled) beep()

    if (phase === "focus") {
      // Record the focus session.
      addSession({
        subjectId,
        date: dayKey(new Date()),
        minutes: pomodoro.focusMinutes,
        type: "focus",
      })
      const newCount = completedFocus + 1
      setCompletedFocus(newCount)
      const longDue = newCount % pomodoro.roundsBeforeLongBreak === 0
      const next: Phase = longDue ? "longBreak" : "shortBreak"
      setPhase(next)
      setSecondsLeft(phaseDuration(next))
      toast.success(`Focus session complete! ${formatMinutes(pomodoro.focusMinutes)} logged.`)
      setRunning(pomodoro.autoStartNext)
    } else {
      setPhase("focus")
      setSecondsLeft(phaseDuration("focus"))
      toast("Break over — ready to focus?")
      setRunning(pomodoro.autoStartNext)
    }
  }, [
    phase,
    subjectId,
    completedFocus,
    pomodoro,
    addSession,
    phaseDuration,
  ])

  // Timer tick.
  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running])

  // Fire completion when hitting zero.
  useEffect(() => {
    if (running && secondsLeft === 0) {
      handlePhaseComplete()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, running])

  const switchPhase = (p: Phase) => {
    setRunning(false)
    setPhase(p)
    setSecondsLeft(phaseDuration(p))
  }

  const reset = () => {
    setRunning(false)
    setSecondsLeft(phaseDuration(phase))
  }

  const skip = () => {
    setRunning(false)
    handlePhaseComplete()
  }

  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60

  const todayMinutes = useMemo(
    () => minutesOnDay(data.sessions, dayKey(new Date())),
    [data.sessions],
  )

  const ringColor = phase === "focus" ? "var(--primary)" : "var(--chart-2)"
  const circumference = 2 * Math.PI * 130

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card className="overflow-hidden">
        <CardContent className="flex flex-col items-center gap-6 py-8">
          {/* Phase switcher */}
          <div className="flex gap-1 rounded-full bg-secondary p-1">
            {(["focus", "shortBreak", "longBreak"] as Phase[]).map((p) => (
              <button
                key={p}
                onClick={() => switchPhase(p)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                  phase === p
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {PHASE_LABEL[p]}
              </button>
            ))}
          </div>

          {/* Ring */}
          <div className="relative flex size-72 items-center justify-center">
            <svg className="absolute size-full -rotate-90" viewBox="0 0 280 280">
              <circle
                cx="140"
                cy="140"
                r="130"
                fill="none"
                stroke="var(--muted)"
                strokeWidth="12"
              />
              <circle
                cx="140"
                cy="140"
                r="130"
                fill="none"
                stroke={ringColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className="font-mono text-6xl font-semibold tabular-nums tracking-tight">
                {minutes.toString().padStart(2, "0")}:
                {seconds.toString().padStart(2, "0")}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                {phase === "focus" ? (
                  <Brain className="size-4" />
                ) : (
                  <Coffee className="size-4" />
                )}
                {PHASE_LABEL[phase]}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={reset}
              aria-label="Reset timer"
            >
              <RotateCcw className="size-4" />
            </Button>
            <Button
              size="lg"
              className="w-36 gap-2"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? (
                <>
                  <Pause className="size-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="size-4" /> Start
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={skip}
              aria-label="Skip phase"
            >
              <SkipForward className="size-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-6">
        <Card>
          <CardContent className="flex flex-col gap-4 py-6">
            <div>
              <label className="text-sm font-medium">Studying</label>
              <p className="text-xs text-muted-foreground">
                Focus sessions are logged to this subject.
              </p>
            </div>
            <Select
              value={subjectId ?? "none"}
              onValueChange={(v) => setSubjectId(v === "none" ? null : v)}
              items={{
                none: "No subject",
                ...Object.fromEntries(data.subjects.map((s) => [s.id, s.name])),
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select subject" />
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
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-4 py-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Focused today</span>
              <span className="text-lg font-semibold">
                {formatMinutes(todayMinutes)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Sessions this round
              </span>
              <Badge variant="secondary">
                {completedFocus} / {pomodoro.roundsBeforeLongBreak}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Daily goal</span>
              <span className="text-sm font-medium">
                {formatMinutes(data.goals.dailyMinutes)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (todayMinutes / Math.max(1, data.goals.dailyMinutes)) * 100,
                  )}%`,
                }}
              />
            </div>
          </CardContent>
        </Card>

        <p className="px-1 text-xs leading-relaxed text-muted-foreground">
          Tip: customize focus and break lengths in Settings. Completed focus
          sessions are saved automatically and feed your dashboard stats.
        </p>
      </div>
    </div>
  )
}
