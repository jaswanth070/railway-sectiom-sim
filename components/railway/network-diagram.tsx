"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { RailwaySimulationEngine } from "@/lib/railway-engine"
import type { Train, Track } from "@/lib/railway-types"
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react"

interface NetworkDiagramProps {
  engine: RailwaySimulationEngine
  onElementClick?: (type: string, id: string) => void
}

export function NetworkDiagram({ engine, onElementClick }: NetworkDiagramProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [state, setState] = useState(engine.getState())

  // Update state periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setState(engine.getState())
    }, 1000)

    return () => clearInterval(interval)
  }, [engine])

  const stations = Array.from(state.stations.values())
  const trains = Array.from(state.trains.values())
  const tracks = Array.from(state.tracks.values())
  const signals = Array.from(state.signals.values())

  const handleZoomIn = () => setZoom((prev) => Math.min(prev * 1.2, 3))
  const handleZoomOut = () => setZoom((prev) => Math.max(prev / 1.2, 0.3))
  const handleReset = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Calculate track path between stations
  const getTrackPath = (track: Track) => {
    const fromStation = stations.find((s) => s.id === track.from)
    const toStation = stations.find((s) => s.id === track.to)

    if (!fromStation || !toStation) return ""

    const x1 = fromStation.position.x
    const y1 = fromStation.position.y
    const x2 = toStation.position.x
    const y2 = toStation.position.y

    return `M ${x1} ${y1} L ${x2} ${y2}`
  }

  // Calculate train position along track
  const getTrainPosition = (train: Train) => {
    if (!train.currentSegment) return null

    // Find the track containing this segment
    const track = tracks.find((t) => t.segments.some((s) => s.id === train.currentSegment))
    if (!track) return null

    const segment = track.segments.find((s) => s.id === train.currentSegment)
    if (!segment) return null

    const fromStation = stations.find((s) => s.id === track.from)
    const toStation = stations.find((s) => s.id === track.to)

    if (!fromStation || !toStation) return null

    // Calculate position along the track
    const progress = (segment.position + segment.length / 2) / track.length
    const x = fromStation.position.x + (toStation.position.x - fromStation.position.x) * progress
    const y = fromStation.position.y + (toStation.position.y - fromStation.position.y) * progress

    return { x, y }
  }

  return (
    <Card className="control-panel h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>Network Diagram</CardTitle>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleZoomIn}>
              <ZoomIn className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="outline" onClick={handleZoomOut}>
              <ZoomOut className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="outline" onClick={handleReset}>
              <RotateCcw className="h-3 w-3" />
            </Button>
            <Badge variant="secondary">{Math.round(zoom * 100)}%</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative h-96 overflow-hidden bg-card border rounded-lg">
          <svg
            ref={svgRef}
            className="w-full h-full cursor-move"
            viewBox="0 0 600 400"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {/* Grid */}
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
                </pattern>
              </defs>
              <rect width="600" height="400" fill="url(#grid)" />

              {/* Tracks */}
              {tracks.map((track) => (
                <g key={track.id}>
                  <path
                    d={getTrackPath(track)}
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                    className="text-primary opacity-80"
                    onClick={() => onElementClick?.("track", track.id)}
                  />
                  {/* Track segments visualization */}
                  {track.segments.map((segment, index) => {
                    const fromStation = stations.find((s) => s.id === track.from)
                    const toStation = stations.find((s) => s.id === track.to)
                    if (!fromStation || !toStation) return null

                    const progress = segment.position / track.length
                    const x = fromStation.position.x + (toStation.position.x - fromStation.position.x) * progress
                    const y = fromStation.position.y + (toStation.position.y - fromStation.position.y) * progress

                    return (
                      <circle
                        key={segment.id}
                        cx={x}
                        cy={y}
                        r="3"
                        fill={segment.isOccupied ? "#ef4444" : "#10b981"}
                        className="cursor-pointer"
                        onClick={() => onElementClick?.("segment", segment.id)}
                      />
                    )
                  })}
                </g>
              ))}

              {/* Stations */}
              {stations.map((station) => (
                <g key={station.id}>
                  <rect
                    x={station.position.x - 15}
                    y={station.position.y - 10}
                    width="30"
                    height="20"
                    rx="4"
                    fill="currentColor"
                    className={`cursor-pointer ${station.isJunction ? "text-accent" : "text-secondary"}`}
                    onClick={() => onElementClick?.("station", station.id)}
                  />
                  <text
                    x={station.position.x}
                    y={station.position.y + 25}
                    textAnchor="middle"
                    className="text-xs fill-current text-foreground font-medium"
                  >
                    {station.name}
                  </text>
                  {/* Platform indicators */}
                  {station.platforms.map((platform, index) => (
                    <rect
                      key={platform.id}
                      x={station.position.x - 12 + index * 6}
                      y={station.position.y - 8}
                      width="4"
                      height="16"
                      fill={platform.isOccupied ? "#ef4444" : "#10b981"}
                      className="cursor-pointer"
                      onClick={() => onElementClick?.("platform", platform.id)}
                    />
                  ))}
                </g>
              ))}

              {/* Signals */}
              {signals.map((signal) => {
                // Find signal position based on segment
                const segment = tracks.flatMap((t) => t.segments).find((s) => s.id === signal.segmentId)
                if (!segment) return null

                const track = tracks.find((t) => t.segments.some((s) => s.id === signal.segmentId))
                if (!track) return null

                const fromStation = stations.find((s) => s.id === track.from)
                const toStation = stations.find((s) => s.id === track.to)
                if (!fromStation || !toStation) return null

                const segmentProgress = segment.position / track.length
                const signalProgress = segmentProgress + (signal.position * segment.length) / track.length
                const x = fromStation.position.x + (toStation.position.x - fromStation.position.x) * signalProgress
                const y = fromStation.position.y + (toStation.position.y - fromStation.position.y) * signalProgress

                const signalColor =
                  signal.aspect === "red" ? "#ef4444" : signal.aspect === "yellow" ? "#eab308" : "#10b981"

                return (
                  <g key={signal.id}>
                    <circle
                      cx={x}
                      cy={y - 8}
                      r="4"
                      fill={signalColor}
                      stroke="currentColor"
                      strokeWidth="1"
                      className="cursor-pointer text-border"
                      onClick={() => onElementClick?.("signal", signal.id)}
                    />
                    <line
                      x1={x}
                      y1={y - 4}
                      x2={x}
                      y2={y + 4}
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-border"
                    />
                  </g>
                )
              })}

              {/* Trains */}
              {trains.map((train) => {
                const position = getTrainPosition(train)
                if (!position) return null

                const trainColor =
                  train.type === "express" ? "#ef4444" : train.type === "passenger" ? "#3b82f6" : "#f97316"

                return (
                  <g key={train.id}>
                    <rect
                      x={position.x - 8}
                      y={position.y - 4}
                      width="16"
                      height="8"
                      rx="2"
                      fill={trainColor}
                      className="cursor-pointer"
                      onClick={() => onElementClick?.("train", train.id)}
                    />
                    <text
                      x={position.x}
                      y={position.y + 15}
                      textAnchor="middle"
                      className="text-xs fill-current text-foreground font-bold"
                    >
                      {train.number}
                    </text>
                    {/* Speed indicator */}
                    <text
                      x={position.x}
                      y={position.y - 8}
                      textAnchor="middle"
                      className="text-xs fill-current text-accent font-medium"
                    >
                      {train.speed}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>

          {/* Legend */}
          <div className="absolute top-4 right-4 bg-card border rounded-lg p-3 space-y-2">
            <div className="text-xs font-medium text-foreground">Legend</div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-accent rounded"></div>
                <span>Junction</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-secondary rounded"></div>
                <span>Station</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded"></div>
                <span>Express</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span>Passenger</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded"></div>
                <span>Freight</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
