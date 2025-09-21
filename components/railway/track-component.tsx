"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Track, TrackSegment } from "@/lib/railway-types"
import { SignalComponent } from "./signal-component"
import { Route, AlertTriangle } from "lucide-react"

interface TrackComponentProps {
  track: Track
  onSegmentClick?: (segmentId: string) => void
  onSignalChange?: (signalId: string, newAspect: "red" | "yellow" | "green") => void
}

export function TrackComponent({ track, onSegmentClick, onSignalChange }: TrackComponentProps) {
  const occupiedSegments = track.segments.filter((s) => s.isOccupied).length
  const totalSegments = track.segments.length

  return (
    <Card className="control-panel">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Route className="h-4 w-4 text-accent" />
            <span>Track {track.id}</span>
          </div>
          <Badge variant={occupiedSegments > 0 ? "destructive" : "default"}>
            {occupiedSegments}/{totalSegments} occupied
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Track Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Length:</span> {track.length} km
            </div>
            <div>
              <span className="text-muted-foreground">Max Speed:</span> {track.maxSpeed} km/h
            </div>
          </div>

          {/* Track Segments */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Segments</h4>
            <div className="grid gap-2">
              {track.segments.map((segment) => (
                <TrackSegmentIndicator
                  key={segment.id}
                  segment={segment}
                  onClick={() => onSegmentClick?.(segment.id)}
                  onSignalChange={onSignalChange}
                />
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface TrackSegmentIndicatorProps {
  segment: TrackSegment
  onClick?: () => void
  onSignalChange?: (signalId: string, newAspect: "red" | "yellow" | "green") => void
}

function TrackSegmentIndicator({ segment, onClick, onSignalChange }: TrackSegmentIndicatorProps) {
  return (
    <div
      className={`p-3 rounded border cursor-pointer transition-colors ${
        segment.isOccupied ? "bg-destructive/20 border-destructive" : "bg-card border-border hover:border-accent"
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{segment.id}</span>
          {segment.isOccupied && <AlertTriangle className="h-3 w-3 text-destructive" />}
        </div>
        <div className="text-xs text-muted-foreground">
          {segment.position}km - {(segment.position + segment.length).toFixed(1)}km
        </div>
      </div>

      {segment.isOccupied && segment.occupiedBy && (
        <div className="text-xs text-destructive mt-1">Occupied by: {segment.occupiedBy}</div>
      )}

      {/* Signals in this segment */}
      {segment.signals.length > 0 && (
        <div className="flex gap-2 mt-2">
          {segment.signals.map((signal) => (
            <SignalComponent key={signal.id} signal={signal} size="sm" onAspectChange={onSignalChange} />
          ))}
        </div>
      )}
    </div>
  )
}

export function TrackVisualization({ track }: { track: Track }) {
  return (
    <div className="flex items-center gap-1 p-2 bg-card rounded border">
      {track.segments.map((segment, index) => (
        <div key={segment.id} className="flex items-center">
          <div
            className={`h-2 w-8 rounded ${segment.isOccupied ? "bg-destructive" : "bg-accent"}`}
            title={`Segment ${segment.id} - ${segment.isOccupied ? "Occupied" : "Free"}`}
          />
          {index < track.segments.length - 1 && <div className="w-1 h-0.5 bg-border" />}
        </div>
      ))}
    </div>
  )
}
