"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Station, Train, Track, Signal } from "@/lib/railway-types"
import { Plus } from "lucide-react"

interface InfrastructureManagerProps {
  onAddStation?: (station: Omit<Station, "id">) => void
  onAddTrain?: (train: Omit<Train, "id">) => void
  onAddTrack?: (track: Omit<Track, "id">) => void
  onAddSignal?: (signal: Omit<Signal, "id">) => void
  onDeleteItem?: (type: string, id: string) => void
  onUpdateItem?: (type: string, id: string, updates: any) => void
}

export function InfrastructureManager({
  onAddStation,
  onAddTrain,
  onAddTrack,
  onAddSignal,
  onDeleteItem,
  onUpdateItem,
}: InfrastructureManagerProps) {
  const [activeTab, setActiveTab] = useState("stations")

  return (
    <Card className="control-panel">
      <CardHeader>
        <CardTitle>Infrastructure Manager</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="stations">Stations</TabsTrigger>
            <TabsTrigger value="trains">Trains</TabsTrigger>
            <TabsTrigger value="tracks">Tracks</TabsTrigger>
            <TabsTrigger value="signals">Signals</TabsTrigger>
          </TabsList>

          <TabsContent value="stations" className="space-y-4">
            <StationManager onAddStation={onAddStation} />
          </TabsContent>

          <TabsContent value="trains" className="space-y-4">
            <TrainManager onAddTrain={onAddTrain} />
          </TabsContent>

          <TabsContent value="tracks" className="space-y-4">
            <TrackManager onAddTrack={onAddTrack} />
          </TabsContent>

          <TabsContent value="signals" className="space-y-4">
            <SignalManager onAddSignal={onAddSignal} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function StationManager({ onAddStation }: { onAddStation?: (station: Omit<Station, "id">) => void }) {
  const [formData, setFormData] = useState({
    name: "",
    x: 0,
    y: 0,
    platforms: 2,
    isJunction: false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const station: Omit<Station, "id"> = {
      name: formData.name,
      position: { x: formData.x, y: formData.y },
      platforms: Array.from({ length: formData.platforms }, (_, i) => ({
        id: `PLT_${formData.name}_${i + 1}`,
        stationId: "", // Will be set when station is created
        number: i + 1,
        isOccupied: false,
      })),
      capacity: formData.platforms,
      isJunction: formData.isJunction,
    }

    onAddStation?.(station)

    // Reset form
    setFormData({
      name: "",
      x: 0,
      y: 0,
      platforms: 2,
      isJunction: false,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="station-name">Station Name</Label>
          <Input
            id="station-name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter station name"
            required
          />
        </div>
        <div>
          <Label htmlFor="platforms">Number of Platforms</Label>
          <Input
            id="platforms"
            type="number"
            min="1"
            max="10"
            value={formData.platforms}
            onChange={(e) => setFormData({ ...formData, platforms: Number.parseInt(e.target.value) })}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="pos-x">Position X</Label>
          <Input
            id="pos-x"
            type="number"
            value={formData.x}
            onChange={(e) => setFormData({ ...formData, x: Number.parseInt(e.target.value) })}
            required
          />
        </div>
        <div>
          <Label htmlFor="pos-y">Position Y</Label>
          <Input
            id="pos-y"
            type="number"
            value={formData.y}
            onChange={(e) => setFormData({ ...formData, y: Number.parseInt(e.target.value) })}
            required
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="is-junction"
          checked={formData.isJunction}
          onChange={(e) => setFormData({ ...formData, isJunction: e.target.checked })}
        />
        <Label htmlFor="is-junction">Is Junction Station</Label>
      </div>

      <Button type="submit" className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        Add Station
      </Button>
    </form>
  )
}

function TrainManager({ onAddTrain }: { onAddTrain?: (train: Omit<Train, "id">) => void }) {
  const [formData, setFormData] = useState({
    number: "",
    type: "passenger" as "passenger" | "freight" | "express",
    maxSpeed: 80,
    length: 150,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const train: Omit<Train, "id"> = {
      number: formData.number,
      type: formData.type,
      speed: 0,
      maxSpeed: formData.maxSpeed,
      length: formData.length,
      schedule: [],
      delay: 0,
      status: "stopped",
    }

    onAddTrain?.(train)

    // Reset form
    setFormData({
      number: "",
      type: "passenger",
      maxSpeed: 80,
      length: 150,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="train-number">Train Number</Label>
          <Input
            id="train-number"
            value={formData.number}
            onChange={(e) => setFormData({ ...formData, number: e.target.value })}
            placeholder="e.g., 12345"
            required
          />
        </div>
        <div>
          <Label htmlFor="train-type">Train Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value: "passenger" | "freight" | "express") => setFormData({ ...formData, type: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="passenger">Passenger</SelectItem>
              <SelectItem value="express">Express</SelectItem>
              <SelectItem value="freight">Freight</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="max-speed">Max Speed (km/h)</Label>
          <Input
            id="max-speed"
            type="number"
            min="30"
            max="200"
            value={formData.maxSpeed}
            onChange={(e) => setFormData({ ...formData, maxSpeed: Number.parseInt(e.target.value) })}
            required
          />
        </div>
        <div>
          <Label htmlFor="train-length">Length (meters)</Label>
          <Input
            id="train-length"
            type="number"
            min="50"
            max="500"
            value={formData.length}
            onChange={(e) => setFormData({ ...formData, length: Number.parseInt(e.target.value) })}
            required
          />
        </div>
      </div>

      <Button type="submit" className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        Add Train
      </Button>
    </form>
  )
}

function TrackManager({ onAddTrack }: { onAddTrack?: (track: Omit<Track, "id">) => void }) {
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    length: 10,
    maxSpeed: 100,
    segments: 10,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const segmentLength = formData.length / formData.segments
    const segments = Array.from({ length: formData.segments }, (_, i) => ({
      id: `SEG_${formData.from}_${formData.to}_${i + 1}`,
      trackId: "", // Will be set when track is created
      position: i * segmentLength,
      length: segmentLength,
      isOccupied: false,
      signals: [],
    }))

    const track: Omit<Track, "id"> = {
      from: formData.from,
      to: formData.to,
      segments,
      length: formData.length,
      maxSpeed: formData.maxSpeed,
    }

    onAddTrack?.(track)

    // Reset form
    setFormData({
      from: "",
      to: "",
      length: 10,
      maxSpeed: 100,
      segments: 10,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="track-from">From Station ID</Label>
          <Input
            id="track-from"
            value={formData.from}
            onChange={(e) => setFormData({ ...formData, from: e.target.value })}
            placeholder="e.g., STN001"
            required
          />
        </div>
        <div>
          <Label htmlFor="track-to">To Station ID</Label>
          <Input
            id="track-to"
            value={formData.to}
            onChange={(e) => setFormData({ ...formData, to: e.target.value })}
            placeholder="e.g., STN002"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="track-length">Length (km)</Label>
          <Input
            id="track-length"
            type="number"
            min="1"
            max="100"
            value={formData.length}
            onChange={(e) => setFormData({ ...formData, length: Number.parseInt(e.target.value) })}
            required
          />
        </div>
        <div>
          <Label htmlFor="track-max-speed">Max Speed (km/h)</Label>
          <Input
            id="track-max-speed"
            type="number"
            min="30"
            max="200"
            value={formData.maxSpeed}
            onChange={(e) => setFormData({ ...formData, maxSpeed: Number.parseInt(e.target.value) })}
            required
          />
        </div>
        <div>
          <Label htmlFor="track-segments">Segments</Label>
          <Input
            id="track-segments"
            type="number"
            min="1"
            max="50"
            value={formData.segments}
            onChange={(e) => setFormData({ ...formData, segments: Number.parseInt(e.target.value) })}
            required
          />
        </div>
      </div>

      <Button type="submit" className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        Add Track
      </Button>
    </form>
  )
}

function SignalManager({ onAddSignal }: { onAddSignal?: (signal: Omit<Signal, "id">) => void }) {
  const [formData, setFormData] = useState({
    segmentId: "",
    position: 0,
    type: "automatic" as "automatic" | "manual" | "home" | "distant",
    aspect: "red" as "red" | "yellow" | "green",
    isControlled: true,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const signal: Omit<Signal, "id"> = {
      segmentId: formData.segmentId,
      position: formData.position,
      type: formData.type,
      aspect: formData.aspect,
      isControlled: formData.isControlled,
    }

    onAddSignal?.(signal)

    // Reset form
    setFormData({
      segmentId: "",
      position: 0,
      type: "automatic",
      aspect: "red",
      isControlled: true,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="signal-segment">Segment ID</Label>
          <Input
            id="signal-segment"
            value={formData.segmentId}
            onChange={(e) => setFormData({ ...formData, segmentId: e.target.value })}
            placeholder="e.g., SEG_STN001_STN002_1"
            required
          />
        </div>
        <div>
          <Label htmlFor="signal-position">Position in Segment</Label>
          <Input
            id="signal-position"
            type="number"
            min="0"
            max="1"
            step="0.1"
            value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: Number.parseFloat(e.target.value) })}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="signal-type">Signal Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value: "automatic" | "manual" | "home" | "distant") =>
              setFormData({ ...formData, type: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="automatic">Automatic</SelectItem>
              <SelectItem value="manual">Manual</SelectItem>
              <SelectItem value="home">Home</SelectItem>
              <SelectItem value="distant">Distant</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="signal-aspect">Initial Aspect</Label>
          <Select
            value={formData.aspect}
            onValueChange={(value: "red" | "yellow" | "green") => setFormData({ ...formData, aspect: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="red">Red</SelectItem>
              <SelectItem value="yellow">Yellow</SelectItem>
              <SelectItem value="green">Green</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="is-controlled"
          checked={formData.isControlled}
          onChange={(e) => setFormData({ ...formData, isControlled: e.target.checked })}
        />
        <Label htmlFor="is-controlled">Manually Controllable</Label>
      </div>

      <Button type="submit" className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        Add Signal
      </Button>
    </form>
  )
}
