import type { SimulationState, Train, Station, Track, Signal, ControlAction, SimulationEvent } from "./railway-types"

export class RailwaySimulationEngine {
  private state: SimulationState
  private eventQueue: SimulationEvent[] = []
  private intervalId: NodeJS.Timeout | null = null
  private eventListeners: ((event: SimulationEvent) => void)[] = []

  constructor() {
    this.state = {
      currentTime: new Date(),
      trains: new Map(),
      stations: new Map(),
      tracks: new Map(),
      signals: new Map(),
      isRunning: false,
      speed: 1,
    }
  }

  // Core simulation methods
  start(): void {
    if (this.state.isRunning) return

    this.state.isRunning = true
    this.intervalId = setInterval(() => {
      this.tick()
    }, 1000 / this.state.speed) // Adjust interval based on simulation speed

    this.emitEvent({
      id: `sim_start_${Date.now()}`,
      type: "train_departure",
      timestamp: new Date(),
      description: "Simulation started",
      severity: "info",
      relatedEntities: [],
    })
  }

  stop(): void {
    if (!this.state.isRunning) return

    this.state.isRunning = false
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }

    this.emitEvent({
      id: `sim_stop_${Date.now()}`,
      type: "train_departure",
      timestamp: new Date(),
      description: "Simulation stopped",
      severity: "info",
      relatedEntities: [],
    })
  }

  private tick(): void {
    // Advance simulation time
    this.state.currentTime = new Date(this.state.currentTime.getTime() + 60000) // 1 minute per tick

    // Update train positions and states
    this.updateTrains()

    // Process scheduled events
    this.processEvents()

    // Check for conflicts and safety violations
    this.checkSafety()
  }

  private updateTrains(): void {
    this.state.trains.forEach((train) => {
      this.updateTrainPosition(train)
      this.checkTrainSchedule(train)
    })
  }

  private updateTrainPosition(train: Train): void {
    if (train.status !== "running") return

    // Simple position update logic
    // In a real implementation, this would be much more complex
    const currentSegment = train.currentSegment
    if (currentSegment) {
      // Move train along track based on speed and time
      // This is a simplified version
      train.speed = Math.min(train.speed + 5, train.maxSpeed)
    }
  }

  private checkTrainSchedule(train: Train): void {
    // Check if train should arrive at next station
    const nextScheduleEntry = train.schedule.find((entry) => entry.arrivalTime > this.state.currentTime)

    if (nextScheduleEntry) {
      const timeDiff = nextScheduleEntry.arrivalTime.getTime() - this.state.currentTime.getTime()
      if (timeDiff <= 60000) {
        // Within 1 minute
        this.handleTrainArrival(train, nextScheduleEntry.stationId)
      }
    }
  }

  private handleTrainArrival(train: Train, stationId: string): void {
    const station = this.state.stations.get(stationId)
    if (!station) return

    // Find available platform
    const availablePlatform = station.platforms.find((p) => !p.isOccupied)
    if (availablePlatform) {
      availablePlatform.isOccupied = true
      availablePlatform.occupiedBy = train.id
      train.currentStation = stationId
      train.status = "stopped"

      this.emitEvent({
        id: `arrival_${train.id}_${Date.now()}`,
        type: "train_arrival",
        timestamp: new Date(),
        description: `Train ${train.number} arrived at ${station.name}`,
        severity: "info",
        relatedEntities: [train.id, stationId],
      })
    } else {
      // No platform available - train must wait
      train.status = "waiting"
      train.delay += 5 // Add 5 minutes delay

      this.emitEvent({
        id: `delay_${train.id}_${Date.now()}`,
        type: "delay",
        timestamp: new Date(),
        description: `Train ${train.number} delayed - no platform available at ${station.name}`,
        severity: "warning",
        relatedEntities: [train.id, stationId],
      })
    }
  }

  private processEvents(): void {
    // Process any queued events
    const currentEvents = this.eventQueue.filter((event) => event.timestamp <= this.state.currentTime)

    currentEvents.forEach((event) => {
      this.emitEvent(event)
    })

    // Remove processed events
    this.eventQueue = this.eventQueue.filter((event) => event.timestamp > this.state.currentTime)
  }

  private checkSafety(): void {
    // Check for trains in same segment
    const segmentOccupancy = new Map<string, string[]>()

    this.state.trains.forEach((train) => {
      if (train.currentSegment) {
        if (!segmentOccupancy.has(train.currentSegment)) {
          segmentOccupancy.set(train.currentSegment, [])
        }
        segmentOccupancy.get(train.currentSegment)!.push(train.id)
      }
    })

    // Check for conflicts
    segmentOccupancy.forEach((trainIds, segmentId) => {
      if (trainIds.length > 1) {
        this.emitEvent({
          id: `safety_${segmentId}_${Date.now()}`,
          type: "emergency",
          timestamp: new Date(),
          description: `SAFETY VIOLATION: Multiple trains in segment ${segmentId}`,
          severity: "error",
          relatedEntities: trainIds,
        })
      }
    })
  }

  // Control methods
  executeAction(action: ControlAction): boolean {
    try {
      switch (action.type) {
        case "signal":
          return this.controlSignal(action.targetId, action.action, action.parameters)
        case "train":
          return this.controlTrain(action.targetId, action.action, action.parameters)
        case "point":
          return this.controlPoint(action.targetId, action.action, action.parameters)
        default:
          return false
      }
    } catch (error) {
      console.error("Error executing action:", error)
      return false
    }
  }

  private controlSignal(signalId: string, action: string, params?: Record<string, any>): boolean {
    const signal = this.state.signals.get(signalId)
    if (!signal) return false

    if (action === "change_aspect" && params?.aspect) {
      const oldAspect = signal.aspect
      signal.aspect = params.aspect

      this.emitEvent({
        id: `signal_${signalId}_${Date.now()}`,
        type: "signal_change",
        timestamp: new Date(),
        description: `Signal ${signalId} changed from ${oldAspect} to ${signal.aspect}`,
        severity: "info",
        relatedEntities: [signalId],
      })

      return true
    }

    return false
  }

  private controlTrain(trainId: string, action: string, params?: Record<string, any>): boolean {
    const train = this.state.trains.get(trainId)
    if (!train) return false

    switch (action) {
      case "emergency_stop":
        train.status = "stopped"
        train.speed = 0
        this.emitEvent({
          id: `emergency_${trainId}_${Date.now()}`,
          type: "emergency",
          timestamp: new Date(),
          description: `Emergency stop applied to train ${train.number}`,
          severity: "error",
          relatedEntities: [trainId],
        })
        return true

      case "set_speed":
        if (params?.speed !== undefined) {
          train.speed = Math.min(params.speed, train.maxSpeed)
          return true
        }
        return false

      default:
        return false
    }
  }

  private controlPoint(pointId: string, action: string, params?: Record<string, any>): boolean {
    // Point control logic would go here
    // For now, just return true as a placeholder
    return true
  }

  // State access methods
  getState(): SimulationState {
    return { ...this.state }
  }

  getTrain(id: string): Train | undefined {
    return this.state.trains.get(id)
  }

  getStation(id: string): Station | undefined {
    return this.state.stations.get(id)
  }

  getSignal(id: string): Signal | undefined {
    return this.state.signals.get(id)
  }

  // Event system
  addEventListener(listener: (event: SimulationEvent) => void): void {
    this.eventListeners.push(listener)
  }

  removeEventListener(listener: (event: SimulationEvent) => void): void {
    const index = this.eventListeners.indexOf(listener)
    if (index > -1) {
      this.eventListeners.splice(index, 1)
    }
  }

  private emitEvent(event: SimulationEvent): void {
    this.eventListeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error("Error in event listener:", error)
      }
    })
  }

  // Initialization methods
  addTrain(train: Train): void {
    this.state.trains.set(train.id, train)
  }

  addStation(station: Station): void {
    this.state.stations.set(station.id, station)
  }

  addTrack(track: Track): void {
    this.state.tracks.set(track.id, track)
  }

  addSignal(signal: Signal): void {
    this.state.signals.set(signal.id, signal)
  }

  setSimulationSpeed(speed: number): void {
    this.state.speed = Math.max(0.1, Math.min(10, speed))

    // Restart interval with new speed if running
    if (this.state.isRunning && this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = setInterval(() => {
        this.tick()
      }, 1000 / this.state.speed)
    }
  }
}
