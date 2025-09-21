// Core types for the railway simulation system
export interface Station {
  id: string
  name: string
  position: { x: number; y: number }
  platforms: Platform[]
  capacity: number
  isJunction: boolean
}

export interface Platform {
  id: string
  stationId: string
  number: number
  isOccupied: boolean
  occupiedBy?: string // train id
}

export interface Track {
  id: string
  from: string // station id
  to: string // station id
  segments: TrackSegment[]
  length: number // in km
  maxSpeed: number // in km/h
}

export interface TrackSegment {
  id: string
  trackId: string
  position: number // distance from start in km
  length: number // segment length in km
  isOccupied: boolean
  occupiedBy?: string // train id
  signals: Signal[]
}

export interface Signal {
  id: string
  segmentId: string
  position: number // position within segment
  aspect: "red" | "yellow" | "green"
  type: "automatic" | "manual" | "home" | "distant"
  isControlled: boolean
}

export interface Train {
  id: string
  number: string
  type: "passenger" | "freight" | "express"
  currentSegment?: string
  currentStation?: string
  speed: number // current speed in km/h
  maxSpeed: number // maximum allowed speed
  length: number // in meters
  schedule: ScheduleEntry[]
  delay: number // in minutes
  status: "running" | "stopped" | "waiting" | "boarding"
}

export interface ScheduleEntry {
  stationId: string
  arrivalTime: Date
  departureTime: Date
  platformNumber?: number
  serviceTime: number // in minutes
}

export interface SimulationState {
  currentTime: Date
  trains: Map<string, Train>
  stations: Map<string, Station>
  tracks: Map<string, Track>
  signals: Map<string, Signal>
  isRunning: boolean
  speed: number // simulation speed multiplier
}

export interface ControlAction {
  type: "signal" | "point" | "train" | "platform"
  targetId: string
  action: string
  parameters?: Record<string, any>
  timestamp: Date
}

export interface SimulationEvent {
  id: string
  type: "train_arrival" | "train_departure" | "signal_change" | "delay" | "emergency"
  timestamp: Date
  description: string
  severity: "info" | "warning" | "error"
  relatedEntities: string[]
}
