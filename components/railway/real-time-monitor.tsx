"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { RailwaySimulationEngine } from "@/lib/railway-engine"
import type { SimulationEvent } from "@/lib/railway-types"
import { Activity, Clock, AlertTriangle, CheckCircle } from "lucide-react"

interface RealTimeMonitorProps {
  engine: RailwaySimulationEngine
  events: SimulationEvent[]
}

export function RealTimeMonitor({ engine, events }: RealTimeMonitorProps) {
  const [state, setState] = useState(engine.getState())
  const [liveUpdates, setLiveUpdates] = useState<string[]>([])

  useEffect(() => {
    const interval = setInterval(() => {
      const newState = engine.getState()
      setState(newState)

      // Generate live updates
      const updates: string[] = []
      const trains = Array.from(newState.trains.values())
      const stations = Array.from(newState.stations.values())

      trains.forEach((train) => {
        if (train.status === "running" && train.speed > 0) {
          updates.push(`Train ${train.number} moving at ${train.speed} km/h`)
        }
        if (train.delay > 0) {
          updates.push(`Train ${train.number} delayed by ${train.delay} minutes`)
        }
      })

      stations.forEach((station) => {
        const occupiedPlatforms = station.platforms.filter((p) => p.isOccupied).length
        if (occupiedPlatforms > 0) {
          updates.push(`${station.name}: ${occupiedPlatforms}/${station.platforms.length} platforms occupied`)
        }
      })

      setLiveUpdates(updates.slice(0, 10))
    }, 2000)

    return () => clearInterval(interval)
  }, [engine])

  const trains = Array.from(state.trains.values())
  const stations = Array.from(state.stations.values())

  const runningTrains = trains.filter((t) => t.status === "running").length
  const delayedTrains = trains.filter((t) => t.delay > 0).length
  const occupiedPlatforms = stations.reduce(
    (acc, station) => acc + station.platforms.filter((p) => p.isOccupied).length,
    0,
  )
  const totalPlatforms = stations.reduce((acc, station) => acc + station.platforms.length, 0)

  const recentEvents = events.slice(0, 8)

  return (
    <div className="space-y-4">
      {/* Live Status Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="control-panel">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-accent">{runningTrains}</div>
                <div className="text-sm text-muted-foreground">Running</div>
              </div>
              <Activity className="h-6 w-6 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card className="control-panel">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className={`text-2xl font-bold ${delayedTrains > 0 ? "text-destructive" : "text-accent"}`}>
                  {delayedTrains}
                </div>
                <div className="text-sm text-muted-foreground">Delayed</div>
              </div>
              <Clock className="h-6 w-6 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Occupancy */}
      <Card className="control-panel">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Platform Occupancy</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="text-lg font-bold">
              {occupiedPlatforms}/{totalPlatforms}
            </div>
            <div className="flex-1 mx-4">
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-accent h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(occupiedPlatforms / totalPlatforms) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {Math.round((occupiedPlatforms / totalPlatforms) * 100)}%
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Updates */}
      <Card className="control-panel">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Live Updates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-32">
            <div className="space-y-1">
              {liveUpdates.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-4">No active updates</div>
              ) : (
                liveUpdates.map((update, index) => (
                  <div key={index} className="text-xs p-2 bg-card rounded border border-border">
                    {update}
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Recent Events */}
      <Card className="control-panel">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Recent Events</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-48">
            <div className="space-y-2">
              {recentEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-2 p-2 bg-card rounded border border-border">
                  <div className="mt-0.5">
                    {event.severity === "error" ? (
                      <AlertTriangle className="h-3 w-3 text-destructive" />
                    ) : event.severity === "warning" ? (
                      <Clock className="h-3 w-3 text-yellow-500" />
                    ) : (
                      <CheckCircle className="h-3 w-3 text-accent" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge
                        className={`text-xs ${
                          event.severity === "error"
                            ? "bg-destructive text-destructive-foreground"
                            : event.severity === "warning"
                              ? "bg-yellow-500 text-white"
                              : "bg-accent text-accent-foreground"
                        }`}
                      >
                        {event.type.replace("_", " ").toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{event.timestamp.toLocaleTimeString()}</span>
                    </div>
                    <p className="text-xs text-foreground mt-1 truncate">{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
