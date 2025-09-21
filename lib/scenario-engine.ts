import type { RailwaySimulationEngine } from "./railway-engine"
import type { TrainingScenario, ScenarioEvent, ScenarioProgress } from "./training-scenarios"

export class ScenarioEngine {
  private engine: RailwaySimulationEngine
  private currentScenario: TrainingScenario | null = null
  private progress: ScenarioProgress | null = null
  private eventListeners: ((event: string, data: any) => void)[] = []
  private scenarioTimer: NodeJS.Timeout | null = null
  private eventQueue: ScenarioEvent[] = []

  constructor(engine: RailwaySimulationEngine) {
    this.engine = engine
  }

  loadScenario(scenario: TrainingScenario): void {
    this.currentScenario = scenario
    this.progress = {
      scenarioId: scenario.id,
      startTime: new Date(),
      currentScore: 100,
      completedObjectives: [],
      penalties: 0,
      actions: [],
      isCompleted: false,
    }

    // Clear existing state
    this.engine.stop()

    // Load scenario initial state
    scenario.initialState.stations.forEach((station) => {
      this.engine.addStation(station)
    })

    scenario.initialState.tracks.forEach((track) => {
      this.engine.addTrack(track)
    })

    scenario.initialState.signals.forEach((signal) => {
      this.engine.addSignal(signal)
    })

    scenario.initialState.trains.forEach((train) => {
      this.engine.addTrain(train)
    })

    // Set up event queue
    this.eventQueue = [...scenario.events]

    // Start scenario timer
    this.startScenarioTimer()

    this.emitEvent("scenario_loaded", { scenario: scenario.title })
  }

  startScenario(): void {
    if (!this.currentScenario || !this.progress) return

    this.engine.start()
    this.emitEvent("scenario_started", { scenario: this.currentScenario.title })
  }

  stopScenario(): void {
    this.engine.stop()
    if (this.scenarioTimer) {
      clearInterval(this.scenarioTimer)
      this.scenarioTimer = null
    }
    this.emitEvent("scenario_stopped", {})
  }

  completeScenario(): void {
    if (!this.currentScenario || !this.progress) return

    this.progress.isCompleted = true
    this.progress.finalScore = this.calculateFinalScore()

    this.stopScenario()
    this.emitEvent("scenario_completed", {
      scenario: this.currentScenario.title,
      score: this.progress.finalScore,
      objectives: this.progress.completedObjectives,
    })
  }

  recordAction(action: string): void {
    if (!this.progress) return

    this.progress.actions.push(action)
    this.checkObjectiveCompletion(action)
    this.emitEvent("action_recorded", { action })
  }

  addPenalty(reason: string, points: number): void {
    if (!this.progress) return

    this.progress.penalties += points
    this.progress.currentScore = Math.max(0, this.progress.currentScore - points)
    this.emitEvent("penalty_added", { reason, points, currentScore: this.progress.currentScore })
  }

  getProgress(): ScenarioProgress | null {
    return this.progress
  }

  getCurrentScenario(): TrainingScenario | null {
    return this.currentScenario
  }

  private startScenarioTimer(): void {
    if (!this.currentScenario) return

    this.scenarioTimer = setInterval(() => {
      this.processScenarioEvents()
      this.checkTimeLimit()
      this.updateScore()
    }, 1000)
  }

  private processScenarioEvents(): void {
    if (!this.progress || !this.currentScenario) return

    const elapsedSeconds = Math.floor((Date.now() - this.progress.startTime.getTime()) / 1000)
    const triggeredEvents = this.eventQueue.filter((event) => event.triggerTime <= elapsedSeconds)

    triggeredEvents.forEach((event) => {
      this.triggerScenarioEvent(event)
    })

    // Remove triggered events
    this.eventQueue = this.eventQueue.filter((event) => event.triggerTime > elapsedSeconds)
  }

  private triggerScenarioEvent(event: ScenarioEvent): void {
    switch (event.type) {
      case "train_delay":
        this.handleTrainDelay(event)
        break
      case "signal_failure":
        this.handleSignalFailure(event)
        break
      case "emergency":
        this.handleEmergency(event)
        break
      case "equipment_failure":
        this.handleEquipmentFailure(event)
        break
      default:
        console.warn("Unknown scenario event type:", event.type)
    }

    this.emitEvent("scenario_event_triggered", { event })
  }

  private handleTrainDelay(event: ScenarioEvent): void {
    const { trainId, delayMinutes } = event.parameters
    const train = this.engine.getTrain(trainId)

    if (train) {
      train.delay += delayMinutes
      this.emitEvent("train_delayed", { trainId, delayMinutes })
    }
  }

  private handleSignalFailure(event: ScenarioEvent): void {
    const { signalId, failureType } = event.parameters
    const signal = this.engine.getSignal(signalId)

    if (signal) {
      signal.aspect = "red"
      signal.isControlled = failureType !== "stuck_red"
      this.emitEvent("signal_failed", { signalId, failureType })
    }
  }

  private handleEmergency(event: ScenarioEvent): void {
    const { trainId, emergencyType } = event.parameters
    this.emitEvent("emergency_declared", { trainId, emergencyType })
  }

  private handleEquipmentFailure(event: ScenarioEvent): void {
    const { affectedSignals } = event.parameters

    affectedSignals.forEach((signalId: string) => {
      const signal = this.engine.getSignal(signalId)
      if (signal) {
        signal.aspect = "red"
        signal.isControlled = false
      }
    })

    this.emitEvent("equipment_failure", { affectedSignals })
  }

  private checkTimeLimit(): void {
    if (!this.progress || !this.currentScenario) return

    const elapsedSeconds = Math.floor((Date.now() - this.progress.startTime.getTime()) / 1000)
    const timeLimit = this.currentScenario.successCriteria.timeLimit

    if (elapsedSeconds >= timeLimit) {
      this.addPenalty("Time limit exceeded", 20)
      this.completeScenario()
    }
  }

  private updateScore(): void {
    if (!this.progress || !this.currentScenario) return

    // Check for ongoing violations
    const state = this.engine.getState()
    const trains = Array.from(state.trains.values())

    // Penalty for excessive delays
    const delayedTrains = trains.filter((t) => t.delay > this.currentScenario!.successCriteria.maxDelayMinutes)
    if (delayedTrains.length > 0) {
      this.addPenalty("Excessive train delays", delayedTrains.length)
    }

    // Check if all objectives are completed
    const allObjectivesCompleted = this.currentScenario.objectives.every((obj) =>
      this.progress!.completedObjectives.includes(obj),
    )

    if (allObjectivesCompleted && !this.progress.isCompleted) {
      this.completeScenario()
    }
  }

  private checkObjectiveCompletion(action: string): void {
    if (!this.progress || !this.currentScenario) return

    // Simple objective checking logic
    // In a real implementation, this would be more sophisticated
    this.currentScenario.objectives.forEach((objective) => {
      if (!this.progress!.completedObjectives.includes(objective)) {
        // Check if action relates to objective
        if (this.isObjectiveRelatedToAction(objective, action)) {
          this.progress!.completedObjectives.push(objective)
          this.emitEvent("objective_completed", { objective })
        }
      }
    })
  }

  private isObjectiveRelatedToAction(objective: string, action: string): boolean {
    // Simple keyword matching - in reality, this would be more sophisticated
    const objectiveLower = objective.toLowerCase()
    const actionLower = action.toLowerCase()

    if (objectiveLower.includes("train") && actionLower.includes("train")) return true
    if (objectiveLower.includes("signal") && actionLower.includes("signal")) return true
    if (objectiveLower.includes("platform") && actionLower.includes("platform")) return true
    if (objectiveLower.includes("emergency") && actionLower.includes("emergency")) return true

    return false
  }

  private calculateFinalScore(): number {
    if (!this.progress || !this.currentScenario) return 0

    let score = this.progress.currentScore

    // Bonus for completed objectives
    const objectiveBonus = (this.progress.completedObjectives.length / this.currentScenario.objectives.length) * 20
    score += objectiveBonus

    // Time bonus
    const elapsedSeconds = Math.floor((Date.now() - this.progress.startTime.getTime()) / 1000)
    const timeLimit = this.currentScenario.successCriteria.timeLimit
    const timeBonus = Math.max(0, ((timeLimit - elapsedSeconds) / timeLimit) * 10)
    score += timeBonus

    return Math.round(Math.max(0, Math.min(100, score)))
  }

  addEventListener(listener: (event: string, data: any) => void): void {
    this.eventListeners.push(listener)
  }

  removeEventListener(listener: (event: string, data: any) => void): void {
    const index = this.eventListeners.indexOf(listener)
    if (index > -1) {
      this.eventListeners.splice(index, 1)
    }
  }

  private emitEvent(event: string, data: any): void {
    this.eventListeners.forEach((listener) => {
      try {
        listener(event, data)
      } catch (error) {
        console.error("Error in scenario event listener:", error)
      }
    })
  }
}
