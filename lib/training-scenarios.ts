import type { Station, Train, Track, Signal } from "./railway-types"

export interface TrainingScenario {
  id: string
  title: string
  description: string
  difficulty: "beginner" | "intermediate" | "advanced"
  duration: number // in minutes
  objectives: string[]
  initialState: {
    stations: Station[]
    trains: Train[]
    tracks: Track[]
    signals: Signal[]
  }
  events: ScenarioEvent[]
  successCriteria: SuccessCriteria
  hints: string[]
}

export interface ScenarioEvent {
  id: string
  triggerTime: number // seconds from start
  type: "train_delay" | "signal_failure" | "emergency" | "weather" | "equipment_failure"
  description: string
  parameters: Record<string, any>
}

export interface SuccessCriteria {
  maxDelayMinutes: number
  minOnTimePercentage: number
  maxEmergencyStops: number
  requiredActions: string[]
  timeLimit: number // seconds
}

export interface ScenarioProgress {
  scenarioId: string
  startTime: Date
  currentScore: number
  completedObjectives: string[]
  penalties: number
  actions: string[]
  isCompleted: boolean
  finalScore?: number
}

export const TRAINING_SCENARIOS: TrainingScenario[] = [
  {
    id: "basic_operations",
    title: "Basic Station Operations",
    description: "Learn fundamental train control and platform management",
    difficulty: "beginner",
    duration: 15,
    objectives: [
      "Successfully manage 3 train arrivals",
      "Maintain platform occupancy below 80%",
      "Keep all trains on schedule",
    ],
    initialState: {
      stations: [
        {
          id: "STN001",
          name: "Training Station A",
          position: { x: 100, y: 100 },
          platforms: [
            { id: "PLT001", stationId: "STN001", number: 1, isOccupied: false },
            { id: "PLT002", stationId: "STN001", number: 2, isOccupied: false },
          ],
          capacity: 2,
          isJunction: false,
        },
        {
          id: "STN002",
          name: "Training Station B",
          position: { x: 300, y: 100 },
          platforms: [{ id: "PLT003", stationId: "STN002", number: 1, isOccupied: false }],
          capacity: 1,
          isJunction: false,
        },
      ],
      trains: [
        {
          id: "TRN001",
          number: "T001",
          type: "passenger",
          speed: 0,
          maxSpeed: 80,
          length: 150,
          schedule: [
            {
              stationId: "STN001",
              arrivalTime: new Date(Date.now() + 3 * 60000),
              departureTime: new Date(Date.now() + 6 * 60000),
              serviceTime: 3,
            },
          ],
          delay: 0,
          status: "running",
        },
        {
          id: "TRN002",
          number: "T002",
          type: "passenger",
          speed: 0,
          maxSpeed: 80,
          length: 150,
          schedule: [
            {
              stationId: "STN001",
              arrivalTime: new Date(Date.now() + 8 * 60000),
              departureTime: new Date(Date.now() + 11 * 60000),
              serviceTime: 3,
            },
          ],
          delay: 0,
          status: "running",
        },
      ],
      tracks: [
        {
          id: "TRK001",
          from: "STN001",
          to: "STN002",
          length: 10,
          maxSpeed: 100,
          segments: [
            {
              id: "SEG001",
              trackId: "TRK001",
              position: 0,
              length: 10,
              isOccupied: false,
              signals: [],
            },
          ],
        },
      ],
      signals: [
        {
          id: "SIG001",
          segmentId: "SEG001",
          position: 0.5,
          aspect: "green",
          type: "automatic",
          isControlled: true,
        },
      ],
    },
    events: [
      {
        id: "delay_event_1",
        triggerTime: 300, // 5 minutes
        type: "train_delay",
        description: "Train T002 experiences a 2-minute delay",
        parameters: { trainId: "TRN002", delayMinutes: 2 },
      },
    ],
    successCriteria: {
      maxDelayMinutes: 5,
      minOnTimePercentage: 80,
      maxEmergencyStops: 0,
      requiredActions: ["platform_assignment", "schedule_management"],
      timeLimit: 900, // 15 minutes
    },
    hints: [
      "Monitor platform availability before train arrivals",
      "Use the train control panel to manage speeds",
      "Check the schedule tab to see upcoming arrivals",
    ],
  },
  {
    id: "signal_management",
    title: "Signal Control and Safety",
    description: "Master signal operations and safety protocols",
    difficulty: "intermediate",
    duration: 20,
    objectives: [
      "Prevent any signal violations",
      "Manage 5 trains through junction safely",
      "Respond to signal failure within 30 seconds",
    ],
    initialState: {
      stations: [
        {
          id: "STN001",
          name: "Junction Central",
          position: { x: 200, y: 200 },
          platforms: [
            { id: "PLT001", stationId: "STN001", number: 1, isOccupied: false },
            { id: "PLT002", stationId: "STN001", number: 2, isOccupied: false },
            { id: "PLT003", stationId: "STN001", number: 3, isOccupied: false },
          ],
          capacity: 3,
          isJunction: true,
        },
        {
          id: "STN002",
          name: "North Terminal",
          position: { x: 200, y: 50 },
          platforms: [{ id: "PLT004", stationId: "STN002", number: 1, isOccupied: false }],
          capacity: 1,
          isJunction: false,
        },
        {
          id: "STN003",
          name: "South Terminal",
          position: { x: 200, y: 350 },
          platforms: [{ id: "PLT005", stationId: "STN003", number: 1, isOccupied: false }],
          capacity: 1,
          isJunction: false,
        },
      ],
      trains: [
        {
          id: "TRN001",
          number: "E001",
          type: "express",
          speed: 0,
          maxSpeed: 120,
          length: 200,
          schedule: [
            {
              stationId: "STN001",
              arrivalTime: new Date(Date.now() + 2 * 60000),
              departureTime: new Date(Date.now() + 4 * 60000),
              serviceTime: 2,
            },
            {
              stationId: "STN002",
              arrivalTime: new Date(Date.now() + 8 * 60000),
              departureTime: new Date(Date.now() + 10 * 60000),
              serviceTime: 2,
            },
          ],
          delay: 0,
          status: "running",
        },
        {
          id: "TRN002",
          number: "P001",
          type: "passenger",
          speed: 0,
          maxSpeed: 80,
          length: 150,
          schedule: [
            {
              stationId: "STN003",
              arrivalTime: new Date(Date.now() + 3 * 60000),
              departureTime: new Date(Date.now() + 6 * 60000),
              serviceTime: 3,
            },
            {
              stationId: "STN001",
              arrivalTime: new Date(Date.now() + 12 * 60000),
              departureTime: new Date(Date.now() + 15 * 60000),
              serviceTime: 3,
            },
          ],
          delay: 0,
          status: "running",
        },
      ],
      tracks: [
        {
          id: "TRK_NORTH",
          from: "STN001",
          to: "STN002",
          length: 15,
          maxSpeed: 120,
          segments: [
            {
              id: "SEG_NORTH_1",
              trackId: "TRK_NORTH",
              position: 0,
              length: 7.5,
              isOccupied: false,
              signals: [
                {
                  id: "SIG_NORTH_1",
                  segmentId: "SEG_NORTH_1",
                  position: 0.8,
                  aspect: "green",
                  type: "automatic",
                  isControlled: true,
                },
              ],
            },
            {
              id: "SEG_NORTH_2",
              trackId: "TRK_NORTH",
              position: 7.5,
              length: 7.5,
              isOccupied: false,
              signals: [],
            },
          ],
        },
        {
          id: "TRK_SOUTH",
          from: "STN001",
          to: "STN003",
          length: 15,
          maxSpeed: 100,
          segments: [
            {
              id: "SEG_SOUTH_1",
              trackId: "TRK_SOUTH",
              position: 0,
              length: 7.5,
              isOccupied: false,
              signals: [
                {
                  id: "SIG_SOUTH_1",
                  segmentId: "SEG_SOUTH_1",
                  position: 0.8,
                  aspect: "green",
                  type: "manual",
                  isControlled: true,
                },
              ],
            },
            {
              id: "SEG_SOUTH_2",
              trackId: "TRK_SOUTH",
              position: 7.5,
              length: 7.5,
              isOccupied: false,
              signals: [],
            },
          ],
        },
      ],
      signals: [],
    },
    events: [
      {
        id: "signal_failure",
        triggerTime: 480, // 8 minutes
        type: "signal_failure",
        description: "Signal SIG_NORTH_1 fails and shows red",
        parameters: { signalId: "SIG_NORTH_1", failureType: "stuck_red" },
      },
    ],
    successCriteria: {
      maxDelayMinutes: 3,
      minOnTimePercentage: 90,
      maxEmergencyStops: 1,
      requiredActions: ["signal_control", "emergency_response"],
      timeLimit: 1200, // 20 minutes
    },
    hints: [
      "Monitor signal aspects carefully at junctions",
      "Use manual signal control when automatic systems fail",
      "Coordinate train movements to prevent conflicts",
    ],
  },
  {
    id: "emergency_response",
    title: "Emergency Situation Management",
    description: "Handle critical emergencies and system failures",
    difficulty: "advanced",
    duration: 25,
    objectives: [
      "Respond to emergency within 60 seconds",
      "Safely evacuate affected area",
      "Restore normal operations",
      "Minimize passenger impact",
    ],
    initialState: {
      stations: [
        {
          id: "STN001",
          name: "Metro Central",
          position: { x: 150, y: 150 },
          platforms: [
            { id: "PLT001", stationId: "STN001", number: 1, isOccupied: false },
            { id: "PLT002", stationId: "STN001", number: 2, isOccupied: false },
            { id: "PLT003", stationId: "STN001", number: 3, isOccupied: false },
            { id: "PLT004", stationId: "STN001", number: 4, isOccupied: false },
          ],
          capacity: 4,
          isJunction: true,
        },
        {
          id: "STN002",
          name: "East Station",
          position: { x: 350, y: 150 },
          platforms: [
            { id: "PLT005", stationId: "STN002", number: 1, isOccupied: false },
            { id: "PLT006", stationId: "STN002", number: 2, isOccupied: false },
          ],
          capacity: 2,
          isJunction: false,
        },
        {
          id: "STN003",
          name: "West Station",
          position: { x: 50, y: 150 },
          platforms: [
            { id: "PLT007", stationId: "STN003", number: 1, isOccupied: false },
            { id: "PLT008", stationId: "STN003", number: 2, isOccupied: false },
          ],
          capacity: 2,
          isJunction: false,
        },
      ],
      trains: [
        {
          id: "TRN001",
          number: "EX101",
          type: "express",
          speed: 100,
          maxSpeed: 140,
          length: 250,
          schedule: [
            {
              stationId: "STN001",
              arrivalTime: new Date(Date.now() + 4 * 60000),
              departureTime: new Date(Date.now() + 6 * 60000),
              serviceTime: 2,
            },
          ],
          delay: 0,
          status: "running",
        },
        {
          id: "TRN002",
          number: "P201",
          type: "passenger",
          speed: 60,
          maxSpeed: 90,
          length: 180,
          schedule: [
            {
              stationId: "STN002",
              arrivalTime: new Date(Date.now() + 3 * 60000),
              departureTime: new Date(Date.now() + 7 * 60000),
              serviceTime: 4,
            },
          ],
          delay: 0,
          status: "running",
        },
        {
          id: "TRN003",
          number: "F301",
          type: "freight",
          speed: 40,
          maxSpeed: 60,
          length: 400,
          schedule: [
            {
              stationId: "STN003",
              arrivalTime: new Date(Date.now() + 8 * 60000),
              departureTime: new Date(Date.now() + 15 * 60000),
              serviceTime: 7,
            },
          ],
          delay: 0,
          status: "running",
        },
      ],
      tracks: [
        {
          id: "TRK_MAIN_EAST",
          from: "STN001",
          to: "STN002",
          length: 20,
          maxSpeed: 140,
          segments: [
            {
              id: "SEG_MAIN_EAST_1",
              trackId: "TRK_MAIN_EAST",
              position: 0,
              length: 10,
              isOccupied: false,
              signals: [
                {
                  id: "SIG_MAIN_EAST_1",
                  segmentId: "SEG_MAIN_EAST_1",
                  position: 0.9,
                  aspect: "green",
                  type: "automatic",
                  isControlled: true,
                },
              ],
            },
            {
              id: "SEG_MAIN_EAST_2",
              trackId: "TRK_MAIN_EAST",
              position: 10,
              length: 10,
              isOccupied: false,
              signals: [],
            },
          ],
        },
        {
          id: "TRK_MAIN_WEST",
          from: "STN001",
          to: "STN003",
          length: 15,
          maxSpeed: 100,
          segments: [
            {
              id: "SEG_MAIN_WEST_1",
              trackId: "TRK_MAIN_WEST",
              position: 0,
              length: 7.5,
              isOccupied: false,
              signals: [
                {
                  id: "SIG_MAIN_WEST_1",
                  segmentId: "SEG_MAIN_WEST_1",
                  position: 0.8,
                  aspect: "green",
                  type: "automatic",
                  isControlled: true,
                },
              ],
            },
            {
              id: "SEG_MAIN_WEST_2",
              trackId: "TRK_MAIN_WEST",
              position: 7.5,
              length: 7.5,
              isOccupied: false,
              signals: [],
            },
          ],
        },
      ],
      signals: [],
    },
    events: [
      {
        id: "emergency_brake_failure",
        triggerTime: 300, // 5 minutes
        type: "emergency",
        description: "Train EX101 reports brake failure approaching Metro Central",
        parameters: { trainId: "TRN001", emergencyType: "brake_failure" },
      },
      {
        id: "power_outage",
        triggerTime: 600, // 10 minutes
        type: "equipment_failure",
        description: "Power outage affects signaling system",
        parameters: { affectedSignals: ["SIG_MAIN_EAST_1", "SIG_MAIN_WEST_1"] },
      },
    ],
    successCriteria: {
      maxDelayMinutes: 10,
      minOnTimePercentage: 70,
      maxEmergencyStops: 3,
      requiredActions: ["emergency_stop", "evacuation_protocol", "system_recovery"],
      timeLimit: 1500, // 25 minutes
    },
    hints: [
      "Use emergency stop immediately when brake failure is reported",
      "Clear all tracks leading to the affected area",
      "Switch to manual signal control during power outages",
      "Coordinate with emergency services for passenger safety",
    ],
  },
]
