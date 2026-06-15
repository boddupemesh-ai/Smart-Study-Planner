"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useStore } from "@/lib/store"
import { formatMinutes } from "@/lib/stats"
import { toast } from "sonner"

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit: string
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-sm font-medium text-muted-foreground">
          {value} {unit}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0])}
      />
    </div>
  )
}

export function SettingsView() {
  const { data, updatePomodoro, updateGoals, resetAll } = useStore()
  const { pomodoro, goals } = data
  const [dailyHours, setDailyHours] = useState(
    String(Math.round((goals.dailyMinutes / 60) * 10) / 10),
  )
  const [weeklyHours, setWeeklyHours] = useState(
    String(Math.round((goals.weeklyMinutes / 60) * 10) / 10),
  )

  const saveGoals = () => {
    const daily = Math.round(parseFloat(dailyHours) * 60)
    const weekly = Math.round(parseFloat(weeklyHours) * 60)
    updateGoals({
      dailyMinutes: isNaN(daily) ? goals.dailyMinutes : daily,
      weeklyMinutes: isNaN(weekly) ? goals.weeklyMinutes : weekly,
    })
    toast.success("Goals updated.")
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {/* Pomodoro settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pomodoro Timer</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <SliderRow
            label="Focus length"
            value={pomodoro.focusMinutes}
            min={5}
            max={60}
            step={5}
            unit="min"
            onChange={(v) => updatePomodoro({ focusMinutes: v })}
          />
          <SliderRow
            label="Short break"
            value={pomodoro.shortBreakMinutes}
            min={1}
            max={20}
            unit="min"
            onChange={(v) => updatePomodoro({ shortBreakMinutes: v })}
          />
          <SliderRow
            label="Long break"
            value={pomodoro.longBreakMinutes}
            min={5}
            max={45}
            step={5}
            unit="min"
            onChange={(v) => updatePomodoro({ longBreakMinutes: v })}
          />
          <SliderRow
            label="Rounds before long break"
            value={pomodoro.roundsBeforeLongBreak}
            min={2}
            max={8}
            unit="rounds"
            onChange={(v) => updatePomodoro({ roundsBeforeLongBreak: v })}
          />
          <Separator />
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <Label>Auto-start next phase</Label>
              <span className="text-xs text-muted-foreground">
                Begin breaks and focus blocks automatically.
              </span>
            </div>
            <Switch
              checked={pomodoro.autoStartNext}
              onCheckedChange={(v) => updatePomodoro({ autoStartNext: v })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <Label>Sound alerts</Label>
              <span className="text-xs text-muted-foreground">
                Play a chime when a phase ends.
              </span>
            </div>
            <Switch
              checked={pomodoro.soundEnabled}
              onCheckedChange={(v) => updatePomodoro({ soundEnabled: v })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Study Goals</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Daily goal (hours)</Label>
              <Input
                type="number"
                min={0}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">
                = {formatMinutes(Math.round(parseFloat(dailyHours || "0") * 60))}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Weekly goal (hours)</Label>
              <Input
                type="number"
                min={0}
                step={0.5}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">
                = {formatMinutes(Math.round(parseFloat(weeklyHours || "0") * 60))}
              </span>
            </div>
          </div>
          <Button className="self-start" onClick={saveGoals}>
            Save goals
          </Button>
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Data</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Your subjects, schedule, tasks, and focus history are saved in this
            browser. Resetting restores the sample data and cannot be undone.
          </p>
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  className="self-start text-destructive"
                />
              }
            >
              Reset all data
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reset all data?</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                This permanently deletes your subjects, schedule, tasks, and focus
                history, and restores the default sample data.
              </p>
              <DialogFooter>
                <Button
                  variant="destructive"
                  onClick={() => {
                    resetAll()
                    toast.success("All data reset.")
                  }}
                >
                  Yes, reset everything
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  )
}
