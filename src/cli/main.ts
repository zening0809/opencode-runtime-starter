import path from "node:path"
import process from "node:process"

import { createStorage } from "../adapters/storage/sqlite.ts"
import { startTui } from "./tui.ts"
import { createRuntime } from "../runtime/index.ts"

function arg(name: string) {
  const idx = process.argv.indexOf(name)
  if (idx === -1) return
  return process.argv[idx + 1]
}

function createDefaultStorage() {
  const cwd = process.cwd()
  return createStorage(path.join(cwd, ".runtime-harness", "runtime.db"))
}

async function main() {
  const cmd = process.argv[2]
  const storage = createDefaultStorage()
  try {
    if (cmd === "remember") {
      const content = arg("--content")
      if (!content) {
        console.error("Missing --content")
        process.exitCode = 1
        return
      }
      const note = storage.addMemoryNote({
        scope: arg("--scope") ?? "project",
        content,
      })
      console.log(JSON.stringify(note, null, 2))
      return
    }

    if (cmd === "inspect") {
      console.log(
        JSON.stringify(
          {
            sessions: storage.listSessions(),
            memoryNotes: storage.searchMemoryNotes(""),
          },
          null,
          2,
        ),
      )
      return
    }

    if (cmd === "run") {
      const task = arg("--task")
      if (!task) {
        console.error("Missing --task")
        process.exitCode = 1
        return
      }
      const runtime = createRuntime({ storage })
      const result = await runtime.run({
        task,
        workdir: arg("--workdir") ?? process.cwd(),
      })
      console.log(JSON.stringify(result, null, 2))
      return
    }

    if (cmd === "tui") {
      await startTui({
        storage,
        workdir: arg("--workdir") ?? process.cwd(),
        resumeLatest: process.argv.includes("--resume-latest"),
      })
      return
    }

    console.error("Usage: run --task <text> | remember --content <text> | inspect | tui")
    process.exitCode = 1
  } finally {
    storage.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
