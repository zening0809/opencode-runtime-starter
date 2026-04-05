import readline from "node:readline/promises"
import process from "node:process"

import { createRuntime } from "../runtime/index.ts"

import type { Storage } from "../adapters/storage/sqlite.ts"
import type { RuntimeEvent } from "../contracts/events.ts"

type TuiState = {
  status: string
  sessionId: string
  events: string[]
}

function inlineText(value: string, limit = 140) {
  const compact = value.replace(/\s+/g, " ").trim()
  if (compact.length <= limit) return compact
  return `${compact.slice(0, limit - 3)}...`
}

function summarizeInput(input: Record<string, unknown>) {
  const pairs = Object.entries(input).filter(([, value]) => value !== undefined)
  if (pairs.length === 0) return ""
  return pairs.map(([key, value]) => `${key}=${JSON.stringify(value)}`).join(" ")
}

function formatEvent(event: RuntimeEvent) {
  switch (event.type) {
    case "session.started":
      return `session.started task=${event.task}`
    case "memory.loaded":
      return `memory.loaded count=${event.count} summary=${event.summary}`
    case "turn.started":
      return `turn.started step=${event.step} kind=${event.kind}`
    case "tool.started":
      return inlineText(`tool.started ${event.toolName} ${summarizeInput(event.input)}`.trim())
    case "patch.recorded":
      return `patch.recorded ${event.filePath} ${event.changeType}`
    case "tool.finished":
      return inlineText(`tool.finished ${event.toolName} status=${event.status} output=${event.output}`.trim())
    case "session.finished":
      return inlineText(`session.finished status=${event.status} output=${event.output}`.trim())
  }
}

export function renderTuiFrame(input: {
  status: string
  sessionId: string
  events: string[]
  prompt: string
}) {
  const header = `STATUS: ${input.status} | SESSION: ${input.sessionId || "-"}`
  const stream = input.events.length > 0 ? input.events : ["(no events yet)"]
  return ["\u001Bc", header, "", ...stream, "", `INPUT: ${input.prompt}`].join("\n")
}

export async function startTui(input: {
  storage: Storage
  workdir?: string
  resumeLatest?: boolean
  stdin?: NodeJS.ReadableStream
  stdout?: NodeJS.WriteStream
}) {
  const stdin = input.stdin ?? process.stdin
  const stdout = input.stdout ?? process.stdout
  const workdir = input.workdir ?? process.cwd()
  const runtime = createRuntime({ storage: input.storage })
  const state: TuiState = {
    status: "idle",
    sessionId: "",
    events: [],
  }

  const render = () => {
    stdout.write(
      renderTuiFrame({
        status: state.status,
        sessionId: state.sessionId,
        events: state.events.slice(-12),
        prompt: "> type a task and press Enter (/exit to quit)",
      }) + "\n",
    )
  }

  const unsubscribe = runtime.subscribe((event) => {
    state.events.push(formatEvent(event))
    if (event.type === "session.started") {
      state.sessionId = event.sessionId
      state.status = "running"
    }
    if (event.type === "session.finished") {
      state.status = event.status
    }
    render()
  })

  const terminal = Boolean((stdin as NodeJS.ReadStream).isTTY && stdout.isTTY)
  const rl = readline.createInterface({
    input: stdin,
    output: stdout,
    terminal,
  })

  async function readPrompt() {
    try {
      return await rl.question("> ")
    } catch (error) {
      if (
        error instanceof Error &&
        (error as NodeJS.ErrnoException).code === "ERR_USE_AFTER_CLOSE"
      ) {
        return
      }
      throw error
    }
  }

  try {
    if (input.resumeLatest) {
      const latest = input.storage.getLatestSession()
      if (latest) {
        state.status = latest.status
        state.sessionId = latest.id
        state.events = [
          `resume.latest session=${latest.id} status=${latest.status}`,
          `resume.task ${latest.task}`,
          `resume.output ${latest.output || "(no output)"}`,
        ]
      }
    }

    render()
    while (true) {
      const line = await readPrompt()
      if (line === undefined) {
        break
      }
      const task = line.trim()

      if (task === "/exit" || task === "/quit") {
        break
      }

      if (!task) {
        render()
        continue
      }

      state.status = "running"
      state.events = [`task.accepted ${task}`]
      render()

      await runtime.run({
        task,
        workdir,
      })
    }
  } finally {
    unsubscribe()
    rl.close()
  }
}
