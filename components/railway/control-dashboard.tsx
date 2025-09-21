"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { RailwaySimulationEngine } from "@/lib/railway-engine"
import type { SimulationEvent } from "@/lib/railway-types"
import { StationComponent } from "./station-component"
import { TrainComponent } from "./train-component"
import { TrackComponent } from "./track-component"
import { SignalComponent } from "./signal-component"
import { InfrastructureManager } from "./infrastructure-manager"
import { Play, Pause, Square, Activity, MapPin, TrainIcon, Route, Zap, Clock } from "lucide-react"

interface ControlDashboardProps {
  engine: RailwaySimulationEngine
  events: SimulationEvent[]
  currentTime: Date
  isRunning: boolean
}

export function ControlDashboard({ engine, events, currentTime, isRunning }: ControlDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedTrain, setSelectedTrain] = useState<string | null>(null)
  const [selectedStation, setSelectedStation] = useState<string | null>(null)
  const [simulationSpeed, setSimulationSpeed] = useState(1)

  // Get current state data
  const state = engine.getState()
  const trains = Array.from(state.trains.values())
  const stations = Array.from(state.stations.values())
  const tracks = Array.from(state.tracks.values())
  const signals = Array.from(state.signals.values())

  const handleTrainControl = (trainId: string, action: string, params?: any) => {
    engine.executeAction({
      type: "train",
      targetId: trainId,
      action,
      parameters: params,
      timestamp: new Date(),
    })
  }

  const handleSignalControl = (signalId: string, newAspect: "red" | "yellow" | "green") => {
    engine.executeAction({
      type: "signal",
      targetId: signalId,
      action: "change_aspect",
      parameters: { aspect: newAspect },
      timestamp: new Date(),
    })
  }

  const handleSpeedChange = (newSpeed: number) => {
    setSimulationSpeed(newSpeed)
    engine.setSimulationSpeed(newSpeed)
  }

  const getSystemStatus = () => {
    const criticalEvents = events.filter((e) => e.severity === "error").length
    const warningEvents = events.filter((e) => e.severity === "warning").length

    if (criticalEvents > 0) return { status: "CRITICAL", color: "text-destructive" }
    if (warningEvents > 0) return { status: "WARNING", color: "text-yellow-500" }
    return { status: "NORMAL", color: "text-accent" }
  }

  const systemStatus = getSystemStatus()

  return (
    <div className="space-y-6">
      {/* Main Control Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button onClick={() => engine.start()} disabled={isRunning} className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              Start
            </Button>
            <Button
              onClick={() => engine.stop()}
              disabled={!isRunning}
              variant="secondary"
              className="flex items-center gap-2"
            >
              <Pause className="h-4 w-4" />
              Pause
            </Button>
            <Button
              onClick={() => {
                trains.forEach((train) => {
                  handleTrainControl(train.id, "emergency_stop")
                })
              }}
              variant="destructive"
              className="flex items-center gap-2"
            >
              <Square className="h-4 w-4" />
              Emergency Stop All
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Speed:</span>
            {[0.5, 1, 2, 5].map((speed) => (
              <Button
                key={speed}
                size="sm"
                variant={simulationSpeed === speed ? "default" : "outline"}
                onClick={() => handleSpeedChange(speed)}
              >
                {speed}x
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Badge variant={isRunning ? "default" : "secondary"}>{isRunning ? "RUNNING" : "STOPPED"}</Badge>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">System Status</div>
            <div className={`font-bold ${systemStatus.color}`}>{systemStatus.status}</div>
          </div>
        </div>
      </div>

      {/* Status Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="control-panel">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrainIcon className="h-5 w-5 text-accent" />
              <div>
                <div className="text-2xl font-bold">{trains.length}</div>
                <div className="text-sm text-muted-foreground">Active Trains</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="control-panel">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-accent" />
              <div>
                <div className="text-2xl font-bold">{stations.length}</div>
                <div className="text-sm text-muted-foreground">Stations</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="control-panel">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Route className="h-5 w-5 text-accent" />
              <div>
                <div className="text-2xl font-bold">{tracks.length}</div>
                <div className="text-sm text-muted-foreground">Track Sections</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="control-panel">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent" />
              <div>
                <div className="text-2xl font-bold">{signals.length}</div>
                <div className="text-sm text-muted-foreground">Signals</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Control Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trains">Trains</TabsTrigger>
          <TabsTrigger value="stations">Stations</TabsTrigger>
          <TabsTrigger value="tracks">Tracks</TabsTrigger>
          <TabsTrigger value="signals">Signals</TabsTrigger>
          <TabsTrigger value="manage">Manage</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Events */}
            <Card className="control-panel">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {events.slice(0, 10).map((event) => (
                      <div
                        key={event.id}
                        className="flex items-center justify-between p-2 rounded bg-card border border-border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Badge
                              className={
                                event.severity === "error"
                                  ? "bg-destructive text-destructive-foreground"
                                  : event.severity === "warning"
                                    ? "bg-yellow-500 text-white"
                                    : "bg-accent text-accent-foreground"
                              }
                            >
                              {event.severity.toUpperCase()}
                            </Badge>
                            <span className="text-sm font-medium">{event.type.replace("_", " ").toUpperCase()}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{event.description}</p>
                        </div>
                        <div className="text-xs text-muted-foreground">{event.timestamp.toLocaleTimeString()}</div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* System Performance */}
            <Card className="control-panel">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  System Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Current Time:</span>
                    <span className="font-mono">{currentTime.toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Simulation Speed:</span>
                    <span className="font-bold">{simulationSpeed}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Running Trains:</span>
                    <span className="font-bold">{trains.filter((t) => t.status === "running").length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Delayed Trains:</span>
                    <span className="font-bold text-destructive">{trains.filter((t) => t.delay > 0).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Occupied Platforms:</span>
                    <span className="font-bold">
                      {stations.reduce((acc, station) => acc + station.platforms.filter((p) => p.isOccupied).length, 0)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trains" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trains.map((train) => (
              <TrainComponent
                key={train.id}
                train={train}
                onTrainControl={handleTrainControl}
                onTrainClick={(trainId) => setSelectedTrain(trainId)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="stations" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stations.map((station) => (
              <StationComponent
                key={station.id}
                station={station}
                onStationClick={(stationId) => setSelectedStation(stationId)}
                onPlatformClick={(platformId) => {
                  console.log("Platform clicked:", platformId)
                }}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tracks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {tracks.map((track) => (
              <TrackComponent
                key={track.id}
                track={track}
                onSegmentClick={(segmentId) => {
                  console.log("Segment clicked:", segmentId)
                }}
                onSignalChange={handleSignalControl}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="signals" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {signals.map((signal) => (
              <SignalComponent
                key={signal.id}
                signal={signal}
                onAspectChange={handleSignalControl}
                onSignalClick={(signalId) => {
                  console.log("Signal clicked:", signalId)
                }}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="manage" className="space-y-4">
          <InfrastructureManager
            onAddStation={(station) => {
              const newStation = {
                ...station,
                id: `STN${String(stations.length + 1).padStart(3, "0")}`,
              }
              newStation.platforms.forEach((platform, index) => {
                platform.id = `PLT_${newStation.id}_${index + 1}`
                platform.stationId = newStation.id
              })
              engine.addStation(newStation)
            }}
            onAddTrain={(train) => {
              const newTrain = {
                ...train,
                id: `TRN${String(trains.length + 1).padStart(3, "0")}`,
              }
              engine.addTrain(newTrain)
            }}
            onAddTrack={(track) => {
              const newTrack = {
                ...track,
                id: `TRK_${track.from}_${track.to}`,
              }
              newTrack.segments.forEach((segment) => {
                segment.trackId = newTrack.id
              })
              engine.addTrack(newTrack)
            }}
            onAddSignal={(signal) => {
              const newSignal = {
                ...signal,
                id: `SIG${String(signals.length + 1).padStart(3, "0")}`,
              }
              engine.addSignal(newSignal)
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
