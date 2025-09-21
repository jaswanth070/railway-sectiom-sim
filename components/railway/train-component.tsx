"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Train } from "@/lib/railway-types"
import { TrainIcon, AlertCircle, Square } from "lucide-react"

interface TrainComponentProps {
  train: Train
  onTrainControl?: (trainId: string, action: string, params?: any) => void
  onTrainClick?: (trainId: string) => void
}

export function TrainComponent({ train, onTrainControl, onTrainClick }: TrainComponentProps) {
  const [showDetails, setShowDetails] = useState(false)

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

  const getTypeColor = (type: string) => {
    switch (type) {
      case "express":
        return "bg-red-500 text-white"
      case "passenger":
        return "bg-blue-500 text-white"
      case "freight":
        return "bg-orange-500 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const handleEmergencyStop = () => {
    onTrainControl?.(train.id, "emergency_stop")
  }

  const handleSpeedChange = (newSpeed: number) => {
    onTrainControl?.(train.id, "set_speed", { speed: newSpeed })
  }

  return (
    <Card
      className="control-panel cursor-pointer hover:border-accent transition-colors"
      onClick={() => onTrainClick?.(train.id)}
    >
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrainIcon className="h-4 w-4 text-accent" />
            <span>Train {train.number}</span>
            <Badge className={getTypeColor(train.type)}>{train.type.toUpperCase()}</Badge>
          </div>
          <Badge className={getStatusColor(train.status)}>{train.status.toUpperCase()}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Speed and Delay Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">{train.speed}</div>
              <div className="text-xs text-muted-foreground">km/h</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${train.delay > 0 ? "text-destructive" : "text-accent"}`}>
                {train.delay > 0 ? `+${train.delay}` : train.delay}
              </div>
              <div className="text-xs text-muted-foreground">min delay</div>
            </div>
          </div>

          {/* Current Location */}
          <div className="text-sm">
            <div className="text-muted-foreground">Current Location:</div>
            <div className="font-medium">
              {train.currentStation
                ? `Station: ${train.currentStation}`
                : train.currentSegment
                  ? `Segment: ${train.currentSegment}`
                  : "Unknown"}
            </div>
          </div>

          {/* Delay Warning */}
          {train.delay > 5 && (
            <div className="flex items-center gap-2 p-2 bg-destructive/20 rounded border border-destructive">
              <AlertCircle className="h-4 w-4 text-destructive" />
              <span className="text-sm text-destructive">Significant delay detected</span>
            </div>
          )}

          {/* Control Buttons */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation()
                setShowDetails(!showDetails)
              }}
            >
              {showDetails ? "Less" : "Details"}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={(e) => {
                e.stopPropagation()
                handleEmergencyStop()
              }}
            >
              <Square className="h-3 w-3 mr-1" />
              Stop
            </Button>
          </div>

          {/* Detailed Information */}
          {showDetails && (
            <div className="space-y-2 text-sm border-t pt-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-muted-foreground">Max Speed:</span> {train.maxSpeed} km/h
                </div>
                <div>
                  <span className="text-muted-foreground">Length:</span> {train.length}m
                </div>
              </div>

              {/* Next Schedule Entry */}
              {train.schedule.length > 0 && (
                <div>
                  <div className="text-muted-foreground">Next Stop:</div>
                  <div className="font-medium">
                    {train.schedule[0].stationId} at {train.schedule[0].arrivalTime.toLocaleTimeString()}
                  </div>
                </div>
              )}

              {/* Speed Controls */}
              <div className="space-y-2">
                <div className="text-muted-foreground">Speed Control:</div>
                <div className="flex gap-1">
                  {[0, 30, 60, 80, train.maxSpeed].map((speed) => (
                    <Button
                      key={speed}
                      size="sm"
                      variant={train.speed === speed ? "default" : "outline"}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleSpeedChange(speed)
                      }}
                      className="text-xs"
                    >
                      {speed}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function TrainIndicator({ train, size = "md" }: { train: Train; size?: "sm" | "md" | "lg" }) {
  const getSize = () => {
    switch (size) {
      case "sm":
        return "h-3 w-6"
      case "lg":
        return "h-6 w-12"
      default:
        return "h-4 w-8"
    }
  }

  return (
    <div
      className={`${getSize()} bg-accent rounded flex items-center justify-center text-xs font-bold text-accent-foreground`}
      title={`Train ${train.number} - ${train.status}`}
    >
      {train.number.slice(-2)}
    </div>
  )
}
