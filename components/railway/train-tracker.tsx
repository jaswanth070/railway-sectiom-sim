"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { RailwaySimulationEngine } from "@/lib/railway-engine"
import type { Train } from "@/lib/railway-types"
import { TrainIcon, MapPin, Clock, Zap } from "lucide-react"

interface TrainTrackerProps {
  engine: RailwaySimulationEngine
  onTrainSelect?: (trainId: string) => void
}

export function TrainTracker({ engine, onTrainSelect }: TrainTrackerProps) {
  const [state, setState] = useState(engine.getState())
  const [selectedTrain, setSelectedTrain] = useState<string | null>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setState(engine.getState())
    }, 1000)

    return () => clearInterval(interval)
  }, [engine])

  const trains = Array.from(state.trains.values())
  const stations = Array.from(state.stations.values())

  const getTrainLocation = (train: Train) => {
    if (train.currentStation) {
      const station = stations.find((s) => s.id === train.currentStation)
      return station ? `At ${station.name}` : "At Station"
    }
    if (train.currentSegment) {
      return `Segment ${train.currentSegment}`
    }
    return "Unknown Location"
  }

  const getNextStation = (train: Train) => {
    const nextSchedule = train.schedule.find((s) => s.arrivalTime > state.currentTime)
    if (nextSchedule) {
      const station = stations.find((s) => s.id === nextSchedule.stationId)
      return station ? station.name : "Unknown"
    }
    return "No scheduled stops"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "bg-accent text-accent-foreground"
      case "stopped":
        return "bg-secondary text-secondary-foreground"
      case "waiting":
        return "bg-yellow-500 text-white"
      case "boarding":
        return "bg-blue-500 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "express":
        return "🚄"
      case "passenger":
        return "🚃"
      case "freight":
        return "🚂"
      default:
        return "🚆"
    }
  }

  return (
    <Card className="control-panel h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <TrainIcon className="h-5 w-5" />
          Train Tracker
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-96">
          <div className="p-4 space-y-3">
            {trains.map((train) => (
              <div
                key={train.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedTrain === train.id
                    ? "border-accent bg-accent/10"
                    : "border-border bg-card hover:border-accent/50"
                }`}
                onClick={() => {
                  setSelectedTrain(train.id)
                  onTrainSelect?.(train.id)
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getTypeIcon(train.type)}</span>
                    <div>
                      <div className="font-medium">Train {train.number}</div>
                      <div className="text-xs text-muted-foreground">{train.type.toUpperCase()}</div>
                    </div>
                  </div>
                  <Badge className={getStatusColor(train.status)}>{train.status.toUpperCase()}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-accent" />
                    <span>{train.speed} km/h</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className={train.delay > 0 ? "text-destructive" : "text-accent"}>
                      {train.delay > 0 ? `+${train.delay}m` : "On time"}
                    </span>
                  </div>
                </div>

                <div className="mt-2 text-xs space-y-1">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    <span>{getTrainLocation(train)}</span>
                  </div>
                  <div className="text-muted-foreground">Next: {getNextStation(train)}</div>
                </div>

                {/* Progress bar for next station */}
                {train.schedule.length > 0 && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Progress to next station</span>
                      <span>
                        {train.schedule[0]?.arrivalTime
                          ? new Date(train.schedule[0].arrivalTime).toLocaleTimeString()
                          : ""}
                      </span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-1">
                      <div
                        className="bg-accent h-1 rounded-full transition-all duration-1000"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              0,
                              ((Date.now() - (train.schedule[0]?.departureTime?.getTime() || Date.now())) /
                                ((train.schedule[0]?.arrivalTime?.getTime() || Date.now()) -
                                  (train.schedule[0]?.departureTime?.getTime() || Date.now()))) *
                                100,
                            ),
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                )}

                {selectedTrain === train.id && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          engine.executeAction({
                            type: "train",
                            targetId: train.id,
                            action: "emergency_stop",
                            timestamp: new Date(),
                          })
                        }}
                      >
                        Stop
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          engine.executeAction({
                            type: "train",
                            targetId: train.id,
                            action: "set_speed",
                            parameters: { speed: train.maxSpeed },
                            timestamp: new Date(),
                          })
                        }}
                      >
                        Max Speed
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
