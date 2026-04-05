import type { SessionStatus, ToolCallRow } from "./types.ts"

export const RUNTIME_EVENT_TYPES = [
  "session.started",
  "memory.loaded",
  "turn.started",
  "tool.started",
  "patch.recorded",
  "tool.finished",
  "session.finished",
] as const

export type RuntimeEventType = (typeof RUNTIME_EVENT_TYPES)[number]

export type RuntimeEvent =
  | {
      type: "session.started"
      sessionId: string
      task: string
      workdir: string
    }
  | {
      type: "memory.loaded"
      sessionId: string
      count: number
      summary: string
    }
  | {
      type: "turn.started"
      sessionId: string
      turnId: string
      step: number
      kind: string
    }
  | {
      type: "tool.started"
      sessionId: string
      turnId: string
      toolCallId: string
      toolName: string
      input: Record<string, unknown>
    }
  | {
      type: "patch.recorded"
      sessionId: string
      turnId: string
      toolCallId: string
      filePath: string
      changeType: "created" | "updated" | "deleted"
    }
  | {
      type: "tool.finished"
      sessionId: string
      turnId: string
      toolCallId: string
      toolName: string
      status: ToolCallRow["status"]
      output: string
    }
  | {
      type: "session.finished"
      sessionId: string
      status: SessionStatus
      output: string
    }
