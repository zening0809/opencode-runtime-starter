export type SessionStatus = "running" | "completed" | "failed"

export type SessionRow = {
  id: string
  task: string
  workdir: string
  status: SessionStatus
  output: string
  createdAt: number
  updatedAt: number
}

export type ToolCallRow = {
  id: string
  sessionId: string
  turnId: string
  toolName: string
  status: "running" | "completed" | "failed"
  inputJson: string
  outputJson: string
  createdAt: number
  updatedAt: number
}

export type PatchRow = {
  id: string
  sessionId: string
  toolCallId: string
  filePath: string
  changeType: "created" | "updated" | "deleted"
  beforeHash: string
  afterHash: string
  createdAt: number
}

export type MemoryNoteRow = {
  id: string
  scope: string
  content: string
  createdAt: number
}

export type RunInput = {
  task: string
  workdir: string
}

export type RunResult = {
  sessionId: string
  status: SessionStatus
  output: string
}

export type AgentTurnInput = {
  task: string
  step: number
  toolResults: Array<{ toolName: string; output: string; input: Record<string, unknown> }>
  memoryNotes: MemoryNoteRow[]
}

export type AgentTurnResult =
  | {
      type: "tool"
      toolName: string
      input: Record<string, unknown>
    }
  | {
      type: "finish"
      output: string
    }

export type ToolContext = {
  workdir: string
}

export type ToolResult = {
  output: string
  patches: Array<{
    filePath: string
    changeType: "created" | "updated" | "deleted"
    beforeHash: string
    afterHash: string
  }>
}

