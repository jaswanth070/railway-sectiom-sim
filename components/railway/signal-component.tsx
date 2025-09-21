"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Signal } from "@/lib/railway-types"
import { Circle, Settings } from "lucide-react"

interface SignalComponentProps {
  signal: Signal
  onAspectChange?: (signalId: string, newAspect: "red" | "yellow" | "green") => void
  onSignalClick?: (signalId: string) => void
  size?: "sm" | "md" | "lg"
}

export function SignalComponent({ signal, onAspectChange, onSignalClick, size = "md" }: SignalComponentProps) {
  const [showControls, setShowControls] = useState(false)

  const getSignalColor = (aspect: string) => {
    switch (aspect) {
      case "red":
        return "text-red-500"
      case "yellow":
        return "text-yellow-500"
      case "green":
        return "text-accent"
      default:
        return "text-muted-foreground"
    }
  }

  const getSignalSize = () => {
    switch (size) {
      case "sm":
        return "h-3 w-3"
      case "lg":
        return "h-6 w-6"
      default:
        return "h-4 w-4"
    }
  }

  const handleAspectChange = (newAspect: "red" | "yellow" | "green") => {
    onAspectChange?.(signal.id, newAspect)
    setShowControls(false)
  }

  if (size === "sm") {
    return (
      <div className="inline-flex items-center cursor-pointer" onClick={() => onSignalClick?.(signal.id)}>
        <Circle className={`${getSignalSize()} ${getSignalColor(signal.aspect)} fill-current`} />
      </div>
    )
  }

  return (
    <Card className="control-panel w-fit">
      <CardContent className="p-3">
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center gap-1">
            <Circle className={`${getSignalSize()} ${getSignalColor(signal.aspect)} fill-current`} />
            <span className="text-xs text-muted-foreground">{signal.id}</span>
          </div>

          <div className="flex flex-col gap-1 text-xs">
            <div className="font-medium">{signal.type.toUpperCase()}</div>
            <div className="text-muted-foreground">{signal.aspect.toUpperCase()}</div>
          </div>

          {signal.isControlled && (
            <Button variant="ghost" size="sm" onClick={() => setShowControls(!showControls)}>
              <Settings className="h-3 w-3" />
            </Button>
          )}
        </div>

        {showControls && signal.isControlled && (
          <div className="mt-3 flex gap-1">
            <Button
              size="sm"
              variant={signal.aspect === "red" ? "default" : "outline"}
              onClick={() => handleAspectChange("red")}
              className="text-xs"
            >
              Red
            </Button>
            <Button
              size="sm"
              variant={signal.aspect === "yellow" ? "default" : "outline"}
              onClick={() => handleAspectChange("yellow")}
              className="text-xs"
            >
              Yellow
            </Button>
            <Button
              size="sm"
              variant={signal.aspect === "green" ? "default" : "outline"}
              onClick={() => handleAspectChange("green")}
              className="text-xs"
            >
              Green
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function SignalMast({ signals }: { signals: Signal[] }) {
  return (
    <div className="flex flex-col gap-1 items-center">
      {signals.map((signal) => (
        <SignalComponent key={signal.id} signal={signal} size="sm" />
      ))}
      <div className="w-0.5 h-8 bg-border"></div>
    </div>
  )
}
