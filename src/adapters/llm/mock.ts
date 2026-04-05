import type { AgentTurnInput, AgentTurnResult } from "../../contracts/types.ts"

function parseCreateFile(task: string) {
  const match = /^create file\s+(.+?)\s+with content\s+([\s\S]+)$/i.exec(task.trim())
  if (!match) return
  return {
    path: match[1]!.trim(),
    content: match[2]!.trim(),
  }
}

function parseReadFile(task: string) {
  const match = /^read file\s+(.+)$/i.exec(task.trim())
  if (!match) return
  return {
    path: match[1]!.trim(),
  }
}

function parseListFiles(task: string) {
  const match = /^list files(?:\s+in\s+(.+))?$/i.exec(task.trim())
  if (!match) return
  return {
    path: match[1]?.trim() || ".",
  }
}

function parseSearchText(task: string) {
  const match = /^(?:search text|grep text|grep)\s+(.+)$/i.exec(task.trim())
  if (!match) return
  return {
    query: match[1]!.trim(),
  }
}

export function createMockAgent() {
  return {
    next(input: AgentTurnInput): AgentTurnResult {
      const create = parseCreateFile(input.task)
      const read = parseReadFile(input.task)
      const list = parseListFiles(input.task)
      const grep = parseSearchText(input.task)

      if (input.toolResults.length === 0 && create) {
        return {
          type: "tool",
          toolName: "write_file",
          input: create,
        }
      }

      if (input.toolResults.length === 0 && read) {
        return {
          type: "tool",
          toolName: "read_file",
          input: read,
        }
      }

      if (input.toolResults.length === 0 && list) {
        return {
          type: "tool",
          toolName: "list_files",
          input: list,
        }
      }

      if (input.toolResults.length === 0 && grep) {
        return {
          type: "tool",
          toolName: "grep_text",
          input: grep,
        }
      }

      if (input.toolResults.length > 0) {
        const [first] = input.toolResults
        if (first && first.toolName !== "write_file") {
          return {
            type: "finish",
            output: first.output,
          }
        }
        return {
          type: "finish",
          output: `Completed after ${input.toolResults.length} tool call(s).`,
        }
      }

      if (input.memoryNotes.length > 0) {
        return {
          type: "finish",
          output: `Relevant memory:\n- ${input.memoryNotes.map((item) => item.content).join("\n- ")}`,
        }
      }

      return {
        type: "finish",
        output: "No action required.",
      }
    },
  }
}
