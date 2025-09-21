"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ScenarioEngine } from "@/lib/scenario-engine"
import type { TrainingScenario, ScenarioProgress } from "@/lib/training-scenarios"
import { TRAINING_SCENARIOS } from "@/lib/training-scenarios"
import { Play, Pause, RotateCcw, Trophy, Target, AlertTriangle, CheckCircle, Lightbulb } from "lucide-react"

interface TrainingInterfaceProps {
  scenarioEngine: ScenarioEngine
}

export function TrainingInterface({ scenarioEngine }: TrainingInterfaceProps) {
  const [selectedScenario, setSelectedScenario] = useState<TrainingScenario | null>(null)
  const [progress, setProgress] = useState<ScenarioProgress | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [scenarioEvents, setScenarioEvents] = useState<string[]>([])
  const [showHints, setShowHints] = useState(false)

  useEffect(() => {
    const handleScenarioEvent = (event: string, data: any) => {
      switch (event) {
        case "scenario_loaded":
          setSelectedScenario(scenarioEngine.getCurrentScenario())
          break
        case "scenario_started":
          setIsRunning(true)
          break
        case "scenario_stopped":
        case "scenario_completed":
          setIsRunning(false)
          break
        case "objective_completed":
          setScenarioEvents((prev) => [`✅ Objective completed: ${data.objective}`, ...prev].slice(0, 10))
          break
        case "penalty_added":
          setScenarioEvents((prev) => [`❌ Penalty: ${data.reason} (-${data.points} points)`, ...prev].slice(0, 10))
          break
        case "scenario_event_triggered":
          setScenarioEvents((prev) => [`⚠️ Event: ${data.event.description}`, ...prev].slice(0, 10))
          break
        default:
          break
      }

      // Update progress
      setProgress(scenarioEngine.getProgress())
    }

    scenarioEngine.addEventListener(handleScenarioEvent)

    // Update progress periodically
    const interval = setInterval(() => {
      setProgress(scenarioEngine.getProgress())
    }, 1000)

    return () => {
      scenarioEngine.removeEventListener(handleScenarioEvent)
      clearInterval(interval)
    }
  }, [scenarioEngine])

  const handleLoadScenario = (scenario: TrainingScenario) => {
    scenarioEngine.loadScenario(scenario)
  }

  const handleStartScenario = () => {
    scenarioEngine.startScenario()
  }

  const handleStopScenario = () => {
    scenarioEngine.stopScenario()
  }

  const handleResetScenario = () => {
    if (selectedScenario) {
      scenarioEngine.loadScenario(selectedScenario)
      setScenarioEvents([])
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-500 text-white"
      case "intermediate":
        return "bg-yellow-500 text-white"
      case "advanced":
        return "bg-red-500 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500"
    if (score >= 60) return "text-yellow-500"
    return "text-red-500"
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getElapsedTime = () => {
    if (!progress) return 0
    return Math.floor((Date.now() - progress.startTime.getTime()) / 1000)
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="scenarios" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="guidance">Guidance</TabsTrigger>
        </TabsList>

        <TabsContent value="scenarios" className="space-y-4">
          <Card className="control-panel">
            <CardHeader>
              <CardTitle>Training Scenarios</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {TRAINING_SCENARIOS.map((scenario) => (
                  <div
                    key={scenario.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedScenario?.id === scenario.id
                        ? "border-accent bg-accent/10"
                        : "border-border bg-card hover:border-accent/50"
                    }`}
                    onClick={() => handleLoadScenario(scenario)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{scenario.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge className={getDifficultyColor(scenario.difficulty)}>
                          {scenario.difficulty.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{scenario.duration}min</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{scenario.description}</p>
                    <div className="space-y-2">
                      <div className="text-xs font-medium">Objectives:</div>
                      <ul className="text-xs text-muted-foreground space-y-1">
                        {scenario.objectives.map((objective, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <Target className="h-3 w-3" />
                            {objective}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          {selectedScenario && progress ? (
            <>
              {/* Control Panel */}
              <Card className="control-panel">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{selectedScenario.title}</span>
                    <div className="flex items-center gap-2">
                      <Button onClick={handleStartScenario} disabled={isRunning} size="sm">
                        <Play className="h-3 w-3 mr-1" />
                        Start
                      </Button>
                      <Button onClick={handleStopScenario} disabled={!isRunning} variant="secondary" size="sm">
                        <Pause className="h-3 w-3 mr-1" />
                        Pause
                      </Button>
                      <Button onClick={handleResetScenario} variant="outline" size="sm">
                        <RotateCcw className="h-3 w-3 mr-1" />
                        Reset
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${getScoreColor(progress.currentScore)}`}>
                        {progress.currentScore}
                      </div>
                      <div className="text-sm text-muted-foreground">Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent">{formatTime(getElapsedTime())}</div>
                      <div className="text-sm text-muted-foreground">Time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent">
                        {progress.completedObjectives.length}/{selectedScenario.objectives.length}
                      </div>
                      <div className="text-sm text-muted-foreground">Objectives</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-destructive">{progress.penalties}</div>
                      <div className="text-sm text-muted-foreground">Penalties</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Objectives Progress */}
              <Card className="control-panel">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Objectives Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedScenario.objectives.map((objective, index) => {
                      const isCompleted = progress.completedObjectives.includes(objective)
                      return (
                        <div key={index} className="flex items-center gap-3">
                          {isCompleted ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />
                          )}
                          <span className={`text-sm ${isCompleted ? "text-green-500 line-through" : ""}`}>
                            {objective}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  <div className="mt-4">
                    <Progress
                      value={(progress.completedObjectives.length / selectedScenario.objectives.length) * 100}
                      className="h-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Recent Events */}
              <Card className="control-panel">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Scenario Events
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-32">
                    <div className="space-y-2">
                      {scenarioEvents.length === 0 ? (
                        <div className="text-sm text-muted-foreground text-center py-4">No events yet</div>
                      ) : (
                        scenarioEvents.map((event, index) => (
                          <div key={index} className="text-sm p-2 bg-card rounded border border-border">
                            {event}
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="control-panel">
              <CardContent className="text-center py-8">
                <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Select a scenario to begin training</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="guidance" className="space-y-4">
          {selectedScenario ? (
            <Card className="control-panel">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Training Guidance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">Scenario Overview</h3>
                  <p className="text-sm text-muted-foreground">{selectedScenario.description}</p>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Success Criteria</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Maximum delay: {selectedScenario.successCriteria.maxDelayMinutes} minutes</li>
                    <li>• Minimum on-time percentage: {selectedScenario.successCriteria.minOnTimePercentage}%</li>
                    <li>• Maximum emergency stops: {selectedScenario.successCriteria.maxEmergencyStops}</li>
                    <li>• Time limit: {formatTime(selectedScenario.successCriteria.timeLimit)}</li>
                  </ul>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Hints</h3>
                    <Button variant="outline" size="sm" onClick={() => setShowHints(!showHints)} className="text-xs">
                      {showHints ? "Hide" : "Show"} Hints
                    </Button>
                  </div>
                  {showHints && (
                    <ul className="text-sm text-muted-foreground space-y-2">
                      {selectedScenario.hints.map((hint, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <Lightbulb className="h-3 w-3 mt-0.5 text-yellow-500" />
                          {hint}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="font-medium mb-2">Key Controls</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Train Control:</div>
                      <ul className="text-muted-foreground">
                        <li>• Speed adjustment</li>
                        <li>• Emergency stop</li>
                        <li>• Platform assignment</li>
                      </ul>
                    </div>
                    <div>
                      <div className="font-medium">Signal Control:</div>
                      <ul className="text-muted-foreground">
                        <li>• Aspect changes</li>
                        <li>• Manual override</li>
                        <li>• Safety protocols</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="control-panel">
              <CardContent className="text-center py-8">
                <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Select a scenario to view guidance</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
