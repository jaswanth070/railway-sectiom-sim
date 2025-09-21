"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Play, Square, AlertTriangle, Settings } from "lucide-react"

interface Node {
  id: string
  pos: [number, number]
  type: "signal" | "junction" | "station" | "platform"
  name?: string
  state: "red" | "yellow" | "green" | "double_yellow"
  trackName?: string
  platformNumber?: number
}

interface Track {
  id: string
  name: string
  from: string
  to: string
  occupiedBy: string | null
  type: "main" | "loop" | "platform"
}

interface Junction {
  state: "main" | "loop" | "platform1" | "platform2" | "platform3"
  routes?: { [key: string]: string }
  from?: { [key: string]: string }
  direction: "main" | "loop" | "platform1" | "platform2" | "platform3"
}

interface Train {
  id: string
  currentTrack: string | null
  position: number
  speed: number
  maxSpeed: number
  priority: number
  state: "running" | "stopped"
  destination?: string
}

const SignalComponent = ({ signal, onClick }: { signal: Node; onClick: () => void }) => {
  return (
    <div className="flex flex-col items-center cursor-pointer" onClick={onClick}>
      <div className="w-10 h-20 bg-gray-800 rounded border-2 border-gray-600 flex flex-col justify-around p-1">
        {/* Top Yellow (Double Yellow aspect) */}
        <div
          className={`w-6 h-4 rounded-full mx-auto ${signal.state === "double_yellow" ? "bg-yellow-400 shadow-yellow-400 shadow-lg" : "bg-gray-600"}`}
        />
        {/* Green */}
        <div
          className={`w-6 h-4 rounded-full mx-auto ${signal.state === "green" ? "bg-green-500 shadow-green-500 shadow-lg" : "bg-gray-600"}`}
        />
        {/* Yellow */}
        <div
          className={`w-6 h-4 rounded-full mx-auto ${signal.state === "yellow" || signal.state === "double_yellow" ? "bg-yellow-400 shadow-yellow-400 shadow-lg" : "bg-gray-600"}`}
        />
        {/* Red */}
        <div
          className={`w-6 h-4 rounded-full mx-auto ${signal.state === "red" ? "bg-red-500 shadow-red-500 shadow-lg" : "bg-gray-600"}`}
        />
      </div>
      <span className="text-xs mt-1 text-white font-mono">{signal.id}</span>
      <span className="text-xs text-gray-400">{signal.trackName}</span>
    </div>
  )
}

const updateSignals = () => {
  // Placeholder for updateSignals function
}

export default function RailwaySimulator() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [nodes, setNodes] = useState<{ [key: string]: Node }>({})
  const [tracks, setTracks] = useState<{ [key: string]: Track }>({})
  const [junctions, setJunctions] = useState<{ [key: string]: Junction }>({})
  const [trains, setTrains] = useState<{ [key: string]: Train }>({})
  const [trainCounter, setTrainCounter] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [selectedSignaling, setSelectedSignaling] = useState<"automatic" | "absolute">("automatic")
  const [safetyAlert, setSafetyAlert] = useState<string | null>(null)

  useEffect(() => {
    const nodeData = [
      // Entry signals
      { id: "HOME_A", pos: [0.05, 0.5] as [number, number], type: "signal" as const, trackName: "Up Main Line" },

      // Station A - Multiple platforms converging to main line
      { id: "J_A_IN", pos: [0.15, 0.5] as [number, number], type: "junction" as const },
      { id: "SIG_A1", pos: [0.22, 0.2] as [number, number], type: "signal" as const, trackName: "Platform 1" },
      { id: "SIG_A2", pos: [0.22, 0.4] as [number, number], type: "signal" as const, trackName: "Platform 2" },
      { id: "SIG_A3", pos: [0.22, 0.6] as [number, number], type: "signal" as const, trackName: "Platform 3" },
      { id: "SIG_A_LOOP", pos: [0.22, 0.8] as [number, number], type: "signal" as const, trackName: "Loop Line" },

      {
        id: "PLATFORM_A1",
        pos: [0.32, 0.2] as [number, number],
        type: "platform" as const,
        name: "Station A - Platform 1",
        platformNumber: 1,
      },
      {
        id: "PLATFORM_A2",
        pos: [0.32, 0.4] as [number, number],
        type: "platform" as const,
        name: "Station A - Platform 2",
        platformNumber: 2,
      },
      {
        id: "PLATFORM_A3",
        pos: [0.32, 0.6] as [number, number],
        type: "platform" as const,
        name: "Station A - Platform 3",
        platformNumber: 3,
      },
      { id: "LOOP_A", pos: [0.32, 0.8] as [number, number], type: "platform" as const, name: "Station A - Loop Line" },

      { id: "STARTER_A1", pos: [0.42, 0.2] as [number, number], type: "signal" as const, trackName: "Platform 1" },
      { id: "STARTER_A2", pos: [0.42, 0.4] as [number, number], type: "signal" as const, trackName: "Platform 2" },
      { id: "STARTER_A3", pos: [0.42, 0.6] as [number, number], type: "signal" as const, trackName: "Platform 3" },
      { id: "STARTER_A_LOOP", pos: [0.42, 0.8] as [number, number], type: "signal" as const, trackName: "Loop Line" },

      { id: "J_A_OUT", pos: [0.52, 0.5] as [number, number], type: "junction" as const },

      // Block section A-B
      { id: "BLOCK_AB", pos: [0.62, 0.5] as [number, number], type: "signal" as const, trackName: "Block A-B" },

      // Station B - Multiple platforms
      { id: "J_B_IN", pos: [0.72, 0.5] as [number, number], type: "junction" as const },
      { id: "SIG_B1", pos: [0.79, 0.2] as [number, number], type: "signal" as const, trackName: "Platform 1" },
      { id: "SIG_B2", pos: [0.79, 0.4] as [number, number], type: "signal" as const, trackName: "Platform 2" },
      { id: "SIG_B3", pos: [0.79, 0.6] as [number, number], type: "signal" as const, trackName: "Platform 3" },
      { id: "SIG_B_LOOP", pos: [0.79, 0.8] as [number, number], type: "signal" as const, trackName: "Loop Line" },

      {
        id: "PLATFORM_B1",
        pos: [0.89, 0.2] as [number, number],
        type: "platform" as const,
        name: "Station B - Platform 1",
        platformNumber: 1,
      },
      {
        id: "PLATFORM_B2",
        pos: [0.89, 0.4] as [number, number],
        type: "platform" as const,
        name: "Station B - Platform 2",
        platformNumber: 2,
      },
      {
        id: "PLATFORM_B3",
        pos: [0.89, 0.6] as [number, number],
        type: "platform" as const,
        name: "Station B - Platform 3",
        platformNumber: 3,
      },
      { id: "LOOP_B", pos: [0.89, 0.8] as [number, number], type: "platform" as const, name: "Station B - Loop Line" },

      { id: "ADVANCE_B", pos: [0.95, 0.5] as [number, number], type: "signal" as const, trackName: "Down Main Line" },
    ]

    const initialNodes: { [key: string]: Node } = {}
    nodeData.forEach((n) => {
      initialNodes[n.id] = { ...n, state: "green" }
    })
    setNodes(initialNodes)

    const trackData = [
      // Entry to Station A
      { id: "UP_MAIN_ENTRY", name: "Up Main Entry", from: "HOME_A", to: "J_A_IN", type: "main" },

      // Station A platform tracks
      { id: "A_P1_APPROACH", name: "A-P1 Approach", from: "J_A_IN", to: "SIG_A1", type: "platform" },
      { id: "A_P2_APPROACH", name: "A-P2 Approach", from: "J_A_IN", to: "SIG_A2", type: "platform" },
      { id: "A_P3_APPROACH", name: "A-P3 Approach", from: "J_A_IN", to: "SIG_A3", type: "platform" },
      { id: "A_LOOP_APPROACH", name: "A-Loop Approach", from: "J_A_IN", to: "SIG_A_LOOP", type: "loop" },

      { id: "A_PLATFORM_1", name: "A Platform 1", from: "SIG_A1", to: "PLATFORM_A1", type: "platform" },
      { id: "A_PLATFORM_2", name: "A Platform 2", from: "SIG_A2", to: "PLATFORM_A2", type: "platform" },
      { id: "A_PLATFORM_3", name: "A Platform 3", from: "SIG_A3", to: "PLATFORM_A3", type: "platform" },
      { id: "A_LOOP_LINE", name: "A Loop Line", from: "SIG_A_LOOP", to: "LOOP_A", type: "loop" },

      { id: "A_P1_DEPARTURE", name: "A-P1 Departure", from: "PLATFORM_A1", to: "STARTER_A1", type: "platform" },
      { id: "A_P2_DEPARTURE", name: "A-P2 Departure", from: "PLATFORM_A2", to: "STARTER_A2", type: "platform" },
      { id: "A_P3_DEPARTURE", name: "A-P3 Departure", from: "PLATFORM_A3", to: "STARTER_A3", type: "platform" },
      { id: "A_LOOP_DEPARTURE", name: "A-Loop Departure", from: "LOOP_A", to: "STARTER_A_LOOP", type: "loop" },

      // Station A convergence to main line
      { id: "A_P1_CONVERGE", name: "A-P1 to Main", from: "STARTER_A1", to: "J_A_OUT", type: "main" },
      { id: "A_P2_CONVERGE", name: "A-P2 to Main", from: "STARTER_A2", to: "J_A_OUT", type: "main" },
      { id: "A_P3_CONVERGE", name: "A-P3 to Main", from: "STARTER_A3", to: "J_A_OUT", type: "main" },
      { id: "A_LOOP_CONVERGE", name: "A-Loop to Main", from: "STARTER_A_LOOP", to: "J_A_OUT", type: "main" },

      // Block section
      { id: "BLOCK_A_B", name: "Block A-B Section", from: "J_A_OUT", to: "BLOCK_AB", type: "main" },
      { id: "BLOCK_B_APPROACH", name: "Block B Approach", from: "BLOCK_AB", to: "J_B_IN", type: "main" },

      // Station B platform tracks
      { id: "B_P1_APPROACH", name: "B-P1 Approach", from: "J_B_IN", to: "SIG_B1", type: "platform" },
      { id: "B_P2_APPROACH", name: "B-P2 Approach", from: "J_B_IN", to: "SIG_B2", type: "platform" },
      { id: "B_P3_APPROACH", name: "B-P3 Approach", from: "J_B_IN", to: "SIG_B3", type: "platform" },
      { id: "B_LOOP_APPROACH", name: "B-Loop Approach", from: "J_B_IN", to: "SIG_B_LOOP", type: "loop" },

      { id: "B_PLATFORM_1", name: "B Platform 1", from: "SIG_B1", to: "PLATFORM_B1", type: "platform" },
      { id: "B_PLATFORM_2", name: "B Platform 2", from: "SIG_B2", to: "PLATFORM_B2", type: "platform" },
      { id: "B_PLATFORM_3", name: "B Platform 3", from: "SIG_B3", to: "PLATFORM_B3", type: "platform" },
      { id: "B_LOOP_LINE", name: "B Loop Line", from: "SIG_B_LOOP", to: "LOOP_B", type: "loop" },

      // Exit
      { id: "DOWN_MAIN_EXIT", name: "Down Main Exit", from: "PLATFORM_B1", to: "ADVANCE_B", type: "main" },
    ]

    const initialTracks: { [key: string]: Track } = {}
    trackData.forEach((t) => {
      initialTracks[t.id] = { ...t, occupiedBy: null }
    })
    setTracks(initialTracks)

    setJunctions({
      J_A_IN: {
        state: "platform1",
        direction: "platform1",
        routes: {
          platform1: "SIG_A1",
          platform2: "SIG_A2",
          platform3: "SIG_A3",
          loop: "SIG_A_LOOP",
        },
      },
      J_A_OUT: {
        state: "main",
        direction: "main",
        from: {
          STARTER_A1: "J_A_OUT",
          STARTER_A2: "J_A_OUT",
          STARTER_A3: "J_A_OUT",
          STARTER_A_LOOP: "J_A_OUT",
        },
      },
      J_B_IN: {
        state: "platform1",
        direction: "platform1",
        routes: {
          platform1: "SIG_B1",
          platform2: "SIG_B2",
          platform3: "SIG_B3",
          loop: "SIG_B_LOOP",
        },
      },
    })
  }, [])

  const findNextTrackId = (fromNodeId: string) => {
    if (fromNodeId in junctions) {
      const j = junctions[fromNodeId]
      if (j.routes) {
        const nextNodeId = j.routes[j.state]
        return Object.values(tracks).find((t) => t.from === fromNodeId && t.to === nextNodeId)?.id
      } else {
        return Object.values(tracks).find((t) => t.from === fromNodeId)?.id
      }
    } else {
      return Object.values(tracks).find((t) => t.from === fromNodeId)?.id
    }
  }

  const checkSafety = (operation: string, targetId?: string): boolean => {
    setSafetyAlert(null)

    if (operation === "dispatch") {
      if (tracks["UP_MAIN_ENTRY"]?.occupiedBy) {
        setSafetyAlert("SAFETY VIOLATION: Cannot dispatch - Up Main Entry block occupied")
        return false
      }

      // Check block overlap - next 2 blocks must be clear for automatic signaling
      if (selectedSignaling === "automatic") {
        const nextBlocks = ["UP_MAIN_ENTRY", "A_P1_APPROACH", "A_PLATFORM_1"]
        for (const blockId of nextBlocks) {
          if (tracks[blockId]?.occupiedBy) {
            setSafetyAlert(`SAFETY VIOLATION: Block overlap - ${tracks[blockId]?.name} occupied`)
            return false
          }
        }
      }
    }

    if (operation === "junction" && targetId) {
      const junction = junctions[targetId]
      if (!junction) return false

      // Check if any trains are in approach blocks
      const approachingTracks = Object.values(tracks).filter((track) => track.to === targetId && track.occupiedBy)

      if (approachingTracks.length > 0) {
        setSafetyAlert(
          `SAFETY VIOLATION: Cannot change point machine ${targetId} - Train ${approachingTracks[0].occupiedBy} approaching`,
        )
        return false
      }

      // Check platform availability for the selected route
      if (junction.routes) {
        const targetSignal = junction.routes[junction.state]
        const platformTrack = Object.values(tracks).find((t) => t.from === targetSignal)
        if (platformTrack?.occupiedBy) {
          setSafetyAlert(`SAFETY VIOLATION: Target platform occupied by ${platformTrack.occupiedBy}`)
          return false
        }
      }
    }

    return true
  }

  const setSignalState = (signalId: string, newState: "red" | "yellow" | "green" | "double_yellow") => {
    if (selectedSignaling === "automatic") {
      setSafetyAlert("Cannot manually control signals in automatic block signaling mode")
      return
    }

    // Additional safety check for absolute block signaling
    if (newState !== "red") {
      const nextTrackId = findNextTrackId(signalId)
      if (nextTrackId && tracks[nextTrackId]?.occupiedBy) {
        setSafetyAlert(`Cannot clear signal ${signalId} - next block occupied by ${tracks[nextTrackId]?.occupiedBy}`)
        return
      }
    }

    setNodes((prev) => ({
      ...prev,
      [signalId]: { ...prev[signalId], state: newState },
    }))
  }

  const getSpeedLimit = (signalState: string): number => {
    switch (signalState) {
      case "red":
        return 0 // Stop
      case "yellow":
        return 30 // Caution - proceed prepared to stop at next signal
      case "double_yellow":
        return 60 // Attention - proceed prepared to pass next signal at restricted speed
      case "green":
        return 100 // Clear - proceed at maximum permitted speed
      default:
        return 0
    }
  }

  // Animation loop
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      updateSimulation()
    }, 100)

    return () => clearInterval(interval)
  }, [isRunning, trains, tracks, nodes, junctions, selectedSignaling])

  // Canvas drawing
  useEffect(() => {
    draw()
  }, [nodes, tracks, trains])

  const updateTrains = () => {
    const updatedTrains = { ...trains }
    const updatedTracks = { ...tracks }

    Object.values(updatedTrains).forEach((train) => {
      if (train.state !== "running" || !train.currentTrack) return

      const currentTrack = updatedTracks[train.currentTrack]
      const endNode = nodes[currentTrack?.to || ""]

      // Apply speed restrictions based on signal
      const speedLimit = getSpeedLimit(endNode?.state || "red")
      const effectiveSpeed = Math.min(train.speed, speedLimit / 100)

      if (speedLimit === 0 && train.position >= 98) {
        return // Stop before red signal
      }

      train.position += effectiveSpeed

      if (train.position >= 100) {
        const nextTrackId = findNextTrackId(currentTrack?.to || "")

        if (currentTrack) {
          updatedTracks[currentTrack.id].occupiedBy = null
        }

        if (nextTrackId && !updatedTracks[nextTrackId]?.occupiedBy) {
          train.currentTrack = nextTrackId
          train.position = 0
          updatedTracks[nextTrackId].occupiedBy = train.id
        } else {
          train.currentTrack = null
          train.state = "stopped"
        }
      }
    })

    setTrains(updatedTrains)
    setTracks(updatedTracks)
  }

  const updateSimulation = () => {
    updateTrains()
    updateSignals()
  }

  const setJunction = (jId: string, route: string) => {
    if (!checkSafety("junction", jId)) return

    setJunctions((prev) => ({
      ...prev,
      [jId]: {
        ...prev[jId],
        state: route as "main" | "loop" | "platform1" | "platform2" | "platform3",
        direction: route as "main" | "loop" | "platform1" | "platform2" | "platform3",
      },
    }))
  }

  const dispatchTrain = (priority = 1, maxSpeed = 80, destination = "Platform 1") => {
    if (!checkSafety("dispatch")) return

    const newTrainCounter = trainCounter + 1
    const trainId = `${newTrainCounter.toString().padStart(3, "0")}`

    setTrains((prev) => ({
      ...prev,
      [trainId]: {
        id: trainId,
        currentTrack: "UP_MAIN_ENTRY",
        position: 0,
        speed: 0.8,
        maxSpeed,
        priority,
        state: "stopped",
        destination,
      },
    }))

    setTracks((prev) => ({
      ...prev,
      UP_MAIN_ENTRY: { ...prev["UP_MAIN_ENTRY"], occupiedBy: trainId },
    }))

    setTrainCounter(newTrainCounter)
  }

  const toggleTrainState = (trainId: string) => {
    setTrains((prev) => ({
      ...prev,
      [trainId]: {
        ...prev[trainId],
        state: prev[trainId].state === "running" ? "stopped" : "running",
      },
    }))
  }

  const removeTrain = (trainId: string) => {
    const train = trains[trainId]
    if (train?.currentTrack) {
      setTracks((prev) => ({
        ...prev,
        [train.currentTrack!]: { ...prev[train.currentTrack!], occupiedBy: null },
      }))
    }

    setTrains((prev) => {
      const { [trainId]: removed, ...rest } = prev
      return rest
    })
  }

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const { width, height } = canvas
    ctx.clearRect(0, 0, width, height)

    // Draw background grid for better visualization
    ctx.strokeStyle = "#1f2937"
    ctx.lineWidth = 1
    for (let i = 0; i < width; i += 50) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, height)
      ctx.stroke()
    }
    for (let i = 0; i < height; i += 50) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(width, i)
      ctx.stroke()
    }

    // Draw tracks with enhanced styling
    ctx.lineWidth = 12
    Object.values(tracks).forEach((track) => {
      const from = nodes[track.from]
      const to = nodes[track.to]
      if (!from || !to) return

      // Color coding based on track type and occupancy
      if (track.occupiedBy) {
        ctx.strokeStyle = "#dc2626" // Red for occupied
      } else {
        switch (track.type) {
          case "main":
            ctx.strokeStyle = "#059669" // Green for main line
            break
          case "loop":
            ctx.strokeStyle = "#d97706" // Orange for loop
            break
          case "platform":
            ctx.strokeStyle = "#2563eb" // Blue for platform
            break
          default:
            ctx.strokeStyle = "#64748b"
        }
      }

      ctx.beginPath()
      ctx.moveTo(from.pos[0] * width, from.pos[1] * height)
      ctx.lineTo(to.pos[0] * width, to.pos[1] * height)
      ctx.stroke()

      // Draw track name with better positioning
      const midX = ((from.pos[0] + to.pos[0]) * width) / 2
      const midY = ((from.pos[1] + to.pos[1]) * height) / 2
      ctx.fillStyle = "#ffffff"
      ctx.font = "bold 11px monospace"
      ctx.textAlign = "center"
      ctx.fillText(track.name, midX, midY - 20)

      // Show occupancy status
      if (track.occupiedBy) {
        ctx.fillStyle = "#fbbf24"
        ctx.font = "bold 10px monospace"
        ctx.fillText(`OCCUPIED: ${track.occupiedBy}`, midX, midY - 5)
      }
    })

    // Draw enhanced infrastructure elements
    Object.values(nodes).forEach((node) => {
      const x = node.pos[0] * width
      const y = node.pos[1] * height

      if (node.type === "platform") {
        // Enhanced platform representation
        ctx.fillStyle = "#1e40af"
        ctx.fillRect(x - 80, y - 30, 160, 60)
        ctx.strokeStyle = "#3b82f6"
        ctx.lineWidth = 3
        ctx.strokeRect(x - 80, y - 30, 160, 60)

        ctx.fillStyle = "white"
        ctx.font = "bold 12px sans-serif"
        ctx.textAlign = "center"
        ctx.fillText(node.name || node.id, x, y - 5)

        if (node.platformNumber) {
          ctx.font = "bold 16px sans-serif"
          ctx.fillText(`PF ${node.platformNumber}`, x, y + 15)
        }
      } else if (node.type === "signal") {
        // Enhanced 4-aspect signal representation
        ctx.fillStyle = "#111827"
        ctx.fillRect(x - 12, y - 25, 24, 50)
        ctx.strokeStyle = "#374151"
        ctx.lineWidth = 2
        ctx.strokeRect(x - 12, y - 25, 24, 50)

        // Signal aspects with proper Indian Railway colors
        const aspects = [
          {
            color: node.state === "double_yellow" ? "#fbbf24" : "#374151",
            y: y - 18,
            glow: node.state === "double_yellow",
          },
          {
            color: node.state === "green" ? "#10b981" : "#374151",
            y: y - 6,
            glow: node.state === "green",
          },
          {
            color: node.state === "yellow" || node.state === "double_yellow" ? "#fbbf24" : "#374151",
            y: y + 6,
            glow: node.state === "yellow" || node.state === "double_yellow",
          },
          {
            color: node.state === "red" ? "#ef4444" : "#374151",
            y: y + 18,
            glow: node.state === "red",
          },
        ]

        aspects.forEach((aspect) => {
          if (aspect.glow) {
            ctx.shadowColor = aspect.color
            ctx.shadowBlur = 10
          }
          ctx.fillStyle = aspect.color
          ctx.beginPath()
          ctx.arc(x, aspect.y, 5, 0, 2 * Math.PI)
          ctx.fill()
          ctx.shadowBlur = 0
        })

        // Signal identification
        ctx.fillStyle = "#ffffff"
        ctx.font = "bold 10px monospace"
        ctx.textAlign = "center"
        ctx.fillText(node.id, x, y + 40)

        if (node.trackName) {
          ctx.font = "9px monospace"
          ctx.fillStyle = "#d1d5db"
          ctx.fillText(node.trackName, x, y + 52)
        }
      } else if (node.type === "junction") {
        // Enhanced point machine representation with direction indicator
        const junction = junctions[node.id]
        ctx.fillStyle =
          junction?.direction === "main" ? "#059669" : junction?.direction === "loop" ? "#d97706" : "#2563eb"

        // Draw point machine as diamond shape
        ctx.beginPath()
        ctx.moveTo(x, y - 20)
        ctx.lineTo(x + 20, y)
        ctx.lineTo(x, y + 20)
        ctx.lineTo(x - 20, y)
        ctx.closePath()
        ctx.fill()

        // Direction indicator
        ctx.fillStyle = "#ffffff"
        ctx.font = "bold 12px sans-serif"
        ctx.textAlign = "center"

        let directionText = ""
        switch (junction?.direction) {
          case "main":
            directionText = "M"
            break
          case "loop":
            directionText = "L"
            break
          case "platform1":
            directionText = "P1"
            break
          case "platform2":
            directionText = "P2"
            break
          case "platform3":
            directionText = "P3"
            break
          default:
            directionText = "?"
        }

        ctx.fillText(directionText, x, y + 4)

        // Junction ID
        ctx.font = "10px monospace"
        ctx.fillText(node.id, x, y + 35)
      }
    })

    // Enhanced train representation with detailed information
    Object.values(trains).forEach((train) => {
      if (!train.currentTrack) return

      const track = tracks[train.currentTrack]
      if (!track) return

      const from = nodes[track.from]
      const to = nodes[track.to]
      if (!from || !to) return

      const progress = train.position / 100.0
      const x = (from.pos[0] + (to.pos[0] - from.pos[0]) * progress) * width
      const y = (from.pos[1] + (to.pos[1] - from.pos[1]) * progress) * height

      // Train body with priority-based coloring
      const trainColors = ["#fbbf24", "#f59e0b", "#d97706", "#b45309", "#92400e"]
      ctx.fillStyle = trainColors[Math.min(train.priority - 1, 4)] || "#fbbf24"
      ctx.fillRect(x - 30, y - 15, 60, 30)

      // Train outline
      ctx.strokeStyle = "#000000"
      ctx.lineWidth = 2
      ctx.strokeRect(x - 30, y - 15, 60, 30)

      // Train information
      ctx.fillStyle = "black"
      ctx.font = "bold 11px sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(`${train.id}`, x, y - 2)
      ctx.font = "9px sans-serif"
      ctx.fillText(`P${train.priority} ${train.maxSpeed}km/h`, x, y + 10)

      // Speed indicator
      const currentSpeed = getSpeedLimit(nodes[track.to]?.state || "red")
      ctx.fillStyle = currentSpeed === 0 ? "#ef4444" : "#10b981"
      ctx.font = "8px sans-serif"
      ctx.fillText(`${currentSpeed}km/h`, x, y + 25)
    })
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Enhanced header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Indian Railway Section Control Simulator</h1>
            <p className="text-gray-300">3-Station Network • Multiple Platform Operations • Block Signaling</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant={selectedSignaling === "automatic" ? "default" : "secondary"}>
              {selectedSignaling === "automatic" ? "Automatic Block" : "Absolute Block"}
            </Badge>
            <Badge variant={isRunning ? "default" : "secondary"}>{isRunning ? "RUNNING" : "STOPPED"}</Badge>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Enhanced canvas area */}
        <div className="flex-grow relative">
          <canvas
            ref={canvasRef}
            width={1200}
            height={800}
            className="w-full h-full bg-gray-800 border-r border-gray-700"
          />
          {safetyAlert && (
            <div className="absolute top-4 left-4 bg-red-600 text-white p-4 rounded-lg flex items-center gap-3 max-w-md">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <div>
                <div className="font-bold">SAFETY ALERT</div>
                <div className="text-sm">{safetyAlert}</div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced control panel */}
        <div className="w-96 bg-gray-800 border-l border-gray-700 overflow-y-auto">
          {/* Signaling System Control */}
          <Card className="m-4 bg-gray-700 border-gray-600">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Signaling System
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={selectedSignaling === "automatic" ? "default" : "outline"}
                  onClick={() => setSelectedSignaling("automatic")}
                  className="text-sm"
                >
                  Automatic Block
                </Button>
                <Button
                  variant={selectedSignaling === "absolute" ? "default" : "outline"}
                  onClick={() => setSelectedSignaling("absolute")}
                  className="text-sm"
                >
                  Absolute Block
                </Button>
              </div>
              <div className="text-xs text-gray-300 p-2 bg-gray-600 rounded">
                {selectedSignaling === "automatic"
                  ? "Multi-aspect automatic signaling with 120m block overlap. Signals change automatically based on track occupancy."
                  : "Manual signal control with absolute block working. Only one train permitted between stations."}
              </div>
            </CardContent>
          </Card>

          {/* Manual Signal Control (Absolute Block only) */}
          {selectedSignaling === "absolute" && (
            <Card className="m-4 bg-gray-700 border-gray-600">
              <CardHeader>
                <CardTitle className="text-white">Manual Signal Control</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {Object.values(nodes)
                    .filter((node) => node.type === "signal")
                    .slice(0, 12)
                    .map((signal) => (
                      <SignalComponent
                        key={signal.id}
                        signal={signal}
                        onClick={() => {
                          const states = ["red", "yellow", "double_yellow", "green"]
                          const currentIndex = states.indexOf(signal.state)
                          const nextState = states[(currentIndex + 1) % states.length]
                          setSignalState(signal.id, nextState as any)
                        }}
                      />
                    ))}
                </div>
                <div className="text-xs text-gray-300 p-2 bg-gray-600 rounded">
                  <div className="grid grid-cols-2 gap-1">
                    <div>🔴 Red: STOP</div>
                    <div>🟡 Yellow: ≤30 km/h</div>
                    <div>🟡🟡 Double Yellow: ≤60 km/h</div>
                    <div>🟢 Green: Max Speed</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Point Machine Control */}
          <Card className="m-4 bg-gray-700 border-gray-600">
            <CardHeader>
              <CardTitle className="text-white">Point Machine Control</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(junctions).map(([jId, junction]) => {
                if (!junction.routes) return null
                return (
                  <div key={jId} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white">{jId}</span>
                      <Badge variant={junction.direction === "main" ? "default" : "secondary"} className="text-xs">
                        → {junction.direction.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {Object.keys(junction.routes).map((route) => (
                        <Button
                          key={route}
                          variant={junction.state === route ? "default" : "outline"}
                          onClick={() => setJunction(jId, route)}
                          className="text-xs h-8"
                        >
                          {route === "main"
                            ? "Main"
                            : route === "loop"
                              ? "Loop"
                              : route.startsWith("platform")
                                ? `P${route.slice(-1)}`
                                : route}
                        </Button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Train Dispatch Control */}
          <Card className="m-4 bg-gray-700 border-gray-600">
            <CardHeader>
              <CardTitle className="text-white">Train Dispatch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="priority" className="text-white text-sm">
                    Priority (1-5)
                  </Label>
                  <Input
                    id="priority"
                    type="number"
                    min="1"
                    max="5"
                    defaultValue="1"
                    className="bg-gray-600 border-gray-500 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="maxSpeed" className="text-white text-sm">
                    Max Speed
                  </Label>
                  <Input
                    id="maxSpeed"
                    type="number"
                    min="30"
                    max="160"
                    defaultValue="80"
                    className="bg-gray-600 border-gray-500 text-white"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="destination" className="text-white text-sm">
                  Destination
                </Label>
                <select
                  id="destination"
                  className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm"
                  defaultValue="Platform 1"
                >
                  <option value="Platform 1">Platform 1</option>
                  <option value="Platform 2">Platform 2</option>
                  <option value="Platform 3">Platform 3</option>
                  <option value="Loop Line">Loop Line</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    const priority = Number.parseInt(
                      (document.getElementById("priority") as HTMLInputElement)?.value || "1",
                    )
                    const maxSpeed = Number.parseInt(
                      (document.getElementById("maxSpeed") as HTMLInputElement)?.value || "80",
                    )
                    const destination =
                      (document.getElementById("destination") as HTMLSelectElement)?.value || "Platform 1"
                    dispatchTrain(priority, maxSpeed, destination)
                  }}
                  className="flex-1"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Dispatch
                </Button>
                <Button variant={isRunning ? "destructive" : "default"} onClick={() => setIsRunning(!isRunning)}>
                  {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Active Trains Monitor */}
          <Card className="m-4 bg-gray-700 border-gray-600">
            <CardHeader>
              <CardTitle className="text-white">Active Trains</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-60 overflow-y-auto">
              {Object.values(trains).map((train) => (
                <div key={train.id} className="bg-gray-600 p-3 rounded border border-gray-500">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={train.state === "running" ? "default" : "secondary"}>Train {train.id}</Badge>
                    <Badge variant="outline" className="text-xs">
                      P{train.priority}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-300 space-y-1">
                    <div>Max Speed: {train.maxSpeed} km/h</div>
                    <div>Destination: {train.destination}</div>
                    <div>Current Block: {train.currentTrack ? tracks[train.currentTrack]?.name : "Completed"}</div>
                    <div>Status: {train.state === "running" ? "RUNNING" : "STOPPED"}</div>
                  </div>
                  <div className="flex gap-1 mt-2">
                    <Button
                      size="sm"
                      variant={train.state === "running" ? "destructive" : "default"}
                      onClick={() => toggleTrainState(train.id)}
                      className="text-xs"
                    >
                      {train.state === "running" ? "Stop" : "Start"}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => removeTrain(train.id)} className="text-xs">
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
              {Object.keys(trains).length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <div className="text-sm">No active trains</div>
                  <div className="text-xs">Dispatch a train to begin operations</div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Block Occupancy Status */}
          <Card className="m-4 bg-gray-700 border-gray-600">
            <CardHeader>
              <CardTitle className="text-white">Block Occupancy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 max-h-40 overflow-y-auto text-xs">
                {Object.entries(tracks).map(([trackId, track]) => (
                  <div key={trackId} className="flex justify-between items-center py-1">
                    <span className="font-mono text-gray-300 truncate flex-1 mr-2">{track.name}</span>
                    <Badge variant={track.occupiedBy ? "destructive" : "secondary"} className="text-xs">
                      {track.occupiedBy || "FREE"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
