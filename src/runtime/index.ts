import { createMockAgent } from "../adapters/llm/mock.ts"
import { executeTool } from "./tool/builtin.ts"
import { createRuntimeEventBus } from "./events.ts"

import type { RunInput, RunResult } from "../contracts/types.ts"
import type { RuntimeEventListener } from "./events.ts"
import type { Storage } from "../adapters/storage/sqlite.ts"

export function createRuntime(input: { storage: Storage }) {
  const agent = createMockAgent()
  const events = createRuntimeEventBus()

  return {
    subscribe(listener: RuntimeEventListener) {
      return events.subscribe(listener)
    },

    async run(params: RunInput): Promise<RunResult> {
      const session = input.storage.createSession({
        task: params.task,
        workdir: params.workdir,
      })
      events.publish({
        type: "session.started",
        sessionId: session.id,
        task: params.task,
        workdir: params.workdir,
      })

      const toolResults: Array<{ toolName: string; output: string; input: Record<string, unknown> }> = []
      const memoryNotes = input.storage.searchMemoryNotes(params.task).slice(0, 5)
      if (memoryNotes.length > 0) {
        events.publish({
          type: "memory.loaded",
          sessionId: session.id,
          count: memoryNotes.length,
          summary: memoryNotes.map((item) => item.content).join(" | "),
        })
      }

      for (let step = 1; step <= 8; step++) {
        const result = agent.next({
          task: params.task,
          step,
          toolResults,
          memoryNotes,
        })

        const turn = input.storage.addTurn({
          sessionId: session.id,
          step,
          kind: result.type,
          data: result,
        })
        events.publish({
          type: "turn.started",
          sessionId: session.id,
          turnId: turn.id,
          step,
          kind: result.type,
        })

        if (result.type === "finish") {
          input.storage.updateSession({
            id: session.id,
            status: "completed",
            output: result.output,
          })
          events.publish({
            type: "session.finished",
            sessionId: session.id,
            status: "completed",
            output: result.output,
          })
          return {
            sessionId: session.id,
            status: "completed",
            output: result.output,
          }
        }

        const toolCall = input.storage.addToolCall({
          sessionId: session.id,
          turnId: turn.id,
          toolName: result.toolName,
          payload: result.input,
        })
        events.publish({
          type: "tool.started",
          sessionId: session.id,
          turnId: turn.id,
          toolCallId: toolCall.id,
          toolName: result.toolName,
          input: result.input,
        })

        try {
          const toolResult = executeTool(result.toolName, result.input, {
            workdir: params.workdir,
          })
          input.storage.finishToolCall({
            id: toolCall.id,
            status: "completed",
            output: toolResult,
          })
          for (const patch of toolResult.patches) {
            input.storage.addPatch({
              sessionId: session.id,
              toolCallId: toolCall.id,
              filePath: patch.filePath,
              changeType: patch.changeType,
              beforeHash: patch.beforeHash,
              afterHash: patch.afterHash,
            })
            events.publish({
              type: "patch.recorded",
              sessionId: session.id,
              turnId: turn.id,
              toolCallId: toolCall.id,
              filePath: patch.filePath,
              changeType: patch.changeType,
            })
          }
          events.publish({
            type: "tool.finished",
            sessionId: session.id,
            turnId: turn.id,
            toolCallId: toolCall.id,
            toolName: result.toolName,
            status: "completed",
            output: toolResult.output,
          })
          toolResults.push({
            toolName: result.toolName,
            output: toolResult.output,
            input: result.input,
          })
        } catch (error) {
          input.storage.finishToolCall({
            id: toolCall.id,
            status: "failed",
            output: { error: error instanceof Error ? error.message : String(error) },
          })
          const message = error instanceof Error ? error.message : String(error)
          input.storage.updateSession({
            id: session.id,
            status: "failed",
            output: message,
          })
          events.publish({
            type: "tool.finished",
            sessionId: session.id,
            turnId: turn.id,
            toolCallId: toolCall.id,
            toolName: result.toolName,
            status: "failed",
            output: message,
          })
          events.publish({
            type: "session.finished",
            sessionId: session.id,
            status: "failed",
            output: message,
          })
          return {
            sessionId: session.id,
            status: "failed",
            output: message,
          }
        }
      }

      input.storage.updateSession({
        id: session.id,
        status: "failed",
        output: "Runtime exceeded max steps",
      })
      events.publish({
        type: "session.finished",
        sessionId: session.id,
        status: "failed",
        output: "Runtime exceeded max steps",
      })
      return {
        sessionId: session.id,
        status: "failed",
        output: "Runtime exceeded max steps",
      }
    },
  }
}
