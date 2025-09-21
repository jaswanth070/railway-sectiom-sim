"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Station, Platform } from "@/lib/railway-types"
import { MapPin } from "lucide-react"

interface StationComponentProps {
  station: Station
  onPlatformClick?: (platformId: string) => void
  onStationClick?: (stationId: string) => void
}

export function StationComponent({ station, onPlatformClick, onStationClick }: StationComponentProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const occupiedPlatforms = station.platforms.filter((p) => p.isOccupied).length
  const totalPlatforms = station.platforms.length

  return (
    <Card
      className="control-panel cursor-pointer hover:border-accent transition-colors"
      onClick={() => onStationClick?.(station.id)}
    >
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-accent" />
            <span>{station.name}</span>
            {station.isJunction && (
              <Badge variant="secondary" className="text-xs">
                Junction
              </Badge>
            )}
          </div>
          <Badge
            variant={
              occupiedPlatforms === 0 ? "default" : occupiedPlatforms === totalPlatforms ? "destructive" : "secondary"
            }
          >
            {occupiedPlatforms}/{totalPlatforms}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Platform Status */}
          <div className="grid grid-cols-2 gap-2">
            {station.platforms.map((platform) => (
              <PlatformIndicator key={platform.id} platform={platform} onClick={() => onPlatformClick?.(platform.id)} />
            ))}
          </div>

          {/* Station Details */}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Capacity: {station.capacity}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                setIsExpanded(!isExpanded)
              }}
            >
              {isExpanded ? "Less" : "More"}
            </Button>
          </div>

          {isExpanded && (
            <div className="space-y-2 text-sm">
              <div>
                Position: ({station.position.x}, {station.position.y})
              </div>
              <div>ID: {station.id}</div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

interface PlatformIndicatorProps {
  platform: Platform
  onClick?: () => void
}

function PlatformIndicator({ platform, onClick }: PlatformIndicatorProps) {
  return (
    <div
      className={`p-2 rounded border text-center cursor-pointer transition-colors ${
        platform.isOccupied
          ? "bg-destructive/20 border-destructive text-destructive-foreground"
          : "bg-accent/20 border-accent text-accent-foreground hover:bg-accent/30"
      }`}
      onClick={onClick}
    >
      <div className="text-xs font-medium">Platform {platform.number}</div>
      {platform.isOccupied && platform.occupiedBy && (
        <div className="text-xs opacity-75 mt-1">Train: {platform.occupiedBy}</div>
      )}
    </div>
  )
}
