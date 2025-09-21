"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { RailwaySimulationEngine } from "@/lib/railway-engine"
import type { SimulationEvent } from "@/lib/railway-types"
import { AlertTriangle, Shield, Zap, Square } from "lucide-react"

interface EmergencyPanelProps {
  engine: RailwaySimulationEngine
  events: SimulationEvent[]
  onEmergencyAction?: (action: string, details: any) => void
}

export function EmergencyPanel({ engine, events, onEmergencyAction }: EmergencyPanelProps) {
  const [isEmergencyMode, setIsEmergencyMode] = useState(false)

  const criticalEvents = events.filter((e) => e.severity === "error")
  const warningEvents = events.filter((e) => e.severity === "warning")

  const handleEmergencyStop = () => {
    const state = engine.getState()
    const trains = Array.from(state.trains.values())

    trains.forEach((train) => {
      engine.executeAction({
        type: "train",
        targetId: train.id,
        action: "emergency_stop",
        timestamp: new Date(),
      })
    })

    setIsEmergencyMode(true)
    onEmergencyAction?.("emergency_stop_all", { trainCount: trains.length })
  }

  const handleSetAllSignalsRed = () => {
    const state = engine.getState()
    const signals = Array.from(state.signals.values())

    signals.forEach((signal) => {
      engine.executeAction({
        type: "signal",
        targetId: signal.id,
        action: "change_aspect",
        parameters: { aspect: "red" },
        timestamp: new Date(),
      })
    })

    onEmergencyAction?.("all_signals_red", { signalCount: signals.length })
  }

  const handleResetEmergency = () => {
    setIsEmergencyMode(false)
    onEmergencyAction?.("reset_emergency", {})
  }

  return (
    <Card className="control-panel border-destructive">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <Shield className="h-5 w-5" />
          Emergency Control Panel
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Emergency Status */}
        {isEmergencyMode && (
          <Alert className="border-destructive bg-destructive/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-destructive font-medium">
              EMERGENCY MODE ACTIVE - All trains have been stopped
            </AlertDescription>
          </Alert>
        )}

        {/* Critical Events Alert */}
        {criticalEvents.length > 0 && (
          <Alert className="border-destructive bg-destructive/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="font-medium text-destructive">
                {criticalEvents.length} Critical Event{criticalEvents.length > 1 ? "s" : ""} Detected
              </div>
              <div className="text-sm mt-1">
                {criticalEvents.slice(0, 2).map((event) => (
                  <div key={event.id}>{event.description}</div>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Emergency Actions */}
        <div className="grid grid-cols-1 gap-3">
          <Button
            onClick={handleEmergencyStop}
            variant="destructive"
            className="w-full flex items-center gap-2"
            disabled={isEmergencyMode}
          >
            <Square className="h-4 w-4" />
            Emergency Stop All Trains
          </Button>

          <Button onClick={handleSetAllSignalsRed} variant="destructive" className="w-full flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Set All Signals to Red
          </Button>

          {isEmergencyMode && (
            <Button
              onClick={handleResetEmergency}
              variant="outline"
              className="w-full flex items-center gap-2 bg-transparent"
            >
              <Shield className="h-4 w-4" />
              Reset Emergency Mode
            </Button>
          )}
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-destructive">{criticalEvents.length}</div>
            <div className="text-xs text-muted-foreground">Critical Events</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-500">{warningEvents.length}</div>
            <div className="text-xs text-muted-foreground">Warnings</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
