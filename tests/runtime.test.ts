import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { createRuntime } from "../src/runtime/index.ts"
import { createStorage } from "../src/adapters/storage/sqlite.ts"

test("runtime executes a tool-driven turn and records a patch", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-starter-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })

  const storage = createStorage(path.join(root, "runtime.db"))
  const runtime = createRuntime({ storage })

  const result = await runtime.run({
    task: "create file hello.txt with content hello world",
    workdir,
  })

  assert.equal(result.status, "completed")
  assert.equal(fs.readFileSync(path.join(workdir, "hello.txt"), "utf8"), "hello world")

  const session = storage.getSession(result.sessionId)
  assert.equal(session?.status, "completed")

  const toolCalls = storage.listToolCalls(result.sessionId)
  assert.equal(toolCalls.length, 1)
  assert.equal(toolCalls[0]?.toolName, "write_file")
  assert.equal(toolCalls[0]?.status, "completed")

  const patches = storage.listPatches(result.sessionId)
  assert.equal(patches.length, 1)
  assert.equal(patches[0]?.filePath, "hello.txt")
  assert.equal(patches[0]?.changeType, "created")
})

test("runtime injects related memory notes into the run context", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-memory-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })

  const storage = createStorage(path.join(root, "runtime.db"))
  storage.addMemoryNote({
    scope: "project",
    content: "Use bun where possible in this project",
  })

  const runtime = createRuntime({ storage })
  const result = await runtime.run({
    task: "what should I use in this project",
    workdir,
  })

  assert.equal(result.status, "completed")
  assert.match(result.output, /Use bun where possible/)
})

test("cli-friendly storage exposes sessions and memory notes for later inspection", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-inspect-"))
  const storage = createStorage(path.join(root, "runtime.db"))

  const note = storage.addMemoryNote({
    scope: "project",
    content: "Prefer small focused files",
  })

  assert.ok(note.id.length > 0)
  const notes = storage.searchMemoryNotes("small files")
  assert.equal(notes.length, 1)
  assert.match(notes[0]?.content ?? "", /small focused files/)
})
