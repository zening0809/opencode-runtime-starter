import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { PassThrough } from "node:stream"

import { createStorage } from "../src/adapters/storage/sqlite.ts"
import { RUNTIME_EVENT_TYPES } from "../src/contracts/events.ts"
import { renderTuiFrame, startTui } from "../src/cli/tui.ts"
import { createRuntime } from "../src/runtime/index.ts"

test("runtime event contracts expose the M1 lifecycle surface", () => {
  assert.deepEqual(RUNTIME_EVENT_TYPES, [
    "session.started",
    "memory.loaded",
    "turn.started",
    "tool.started",
    "patch.recorded",
    "tool.finished",
    "session.finished",
  ])
})

test("runtime emits ordered lifecycle events for a one-tool session", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-events-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })

  const storage = createStorage(path.join(root, "runtime.db"))
  const runtime = createRuntime({ storage })
  const seen: string[] = []

  const unsubscribe = runtime.subscribe((event) => {
    seen.push(event.type)
  })

  const result = await runtime.run({
    task: "create file hello.txt with content hello tui",
    workdir,
  })

  unsubscribe()
  storage.close()

  assert.equal(result.status, "completed")
  assert.deepEqual(seen, [
    "session.started",
    "turn.started",
    "tool.started",
    "patch.recorded",
    "tool.finished",
    "turn.started",
    "session.finished",
  ])
})

test("tui frame renders status, event stream, and prompt marker", () => {
  const frame = renderTuiFrame({
    status: "running",
    sessionId: "session-123",
    events: ["session.started task=create demo", "tool.finished write_file"],
    prompt: "> create file hello.txt with content hello",
  })

  assert.match(frame, /STATUS: running/i)
  assert.match(frame, /session-123/)
  assert.match(frame, /session\.started task=create demo/)
  assert.match(frame, /tool\.finished write_file/)
  assert.match(frame, /> create file hello\.txt with content hello/)
})

test("cli tui runs a scripted session without stderr warnings", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-tui-cli-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })

  const run = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "src/cli/main.ts", "tui", "--workdir", workdir],
    {
      cwd: path.join(import.meta.dirname, ".."),
      input: "create file hello.txt with content hello from scripted tui\n/exit\n",
      encoding: "utf8",
    },
  )

  assert.equal(run.status, 0)
  assert.equal(run.stderr, "")
  assert.equal(fs.readFileSync(path.join(workdir, "hello.txt"), "utf8"), "hello from scripted tui")
})

test("tui stream shows memory injection and patch summaries", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-tui-memory-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })

  const storage = createStorage(path.join(root, "runtime.db"))
  storage.addMemoryNote({
    scope: "project",
    content: "hello from tui should stay in small focused files",
  })

  const stdin = new PassThrough()
  const stdout = new PassThrough()
  let output = ""
  stdout.setEncoding("utf8")
  stdout.on("data", (chunk) => {
    output += chunk
  })

  stdin.end("create file hello.txt with content hello from tui\n/exit\n")

  await startTui({
    storage,
    workdir,
    stdin,
    stdout: stdout as unknown as NodeJS.WriteStream,
  })

  storage.close()

  assert.match(output, /memory\.loaded/i)
  assert.match(output, /small focused files/i)
  assert.match(output, /patch\.recorded hello\.txt created/i)
})

test("storage exposes the latest session for resume flows", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-latest-session-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })

  const storage = createStorage(path.join(root, "runtime.db"))
  const runtime = createRuntime({ storage })

  await runtime.run({
    task: "hello",
    workdir,
  })

  await runtime.run({
    task: "create file hello.txt with content resume latest",
    workdir,
  })

  const latest = storage.getLatestSession()
  storage.close()

  assert.ok(latest)
  assert.equal(latest?.task, "create file hello.txt with content resume latest")
  assert.equal(latest?.status, "completed")
})

test("tui can render the latest session summary on startup", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-tui-resume-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })

  const storage = createStorage(path.join(root, "runtime.db"))
  const runtime = createRuntime({ storage })

  const first = await runtime.run({
    task: "create file hello.txt with content resume me",
    workdir,
  })

  const stdin = new PassThrough()
  const stdout = new PassThrough()
  let output = ""
  stdout.setEncoding("utf8")
  stdout.on("data", (chunk) => {
    output += chunk
  })

  stdin.end("/exit\n")

  await startTui({
    storage,
    workdir,
    resumeLatest: true,
    stdin,
    stdout: stdout as unknown as NodeJS.WriteStream,
  })

  storage.close()

  assert.match(output, /resume\.latest/i)
  assert.match(output, new RegExp(first.sessionId))
  assert.match(output, /create file hello\.txt with content resume me/i)
  assert.match(output, /status=completed/i)
})

test("runtime can inspect files through mock-agent read, list, and grep tasks", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-inspect-flow-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(path.join(workdir, "src"), { recursive: true })
  fs.writeFileSync(path.join(workdir, "notes.txt"), "hello inspect flow\n", "utf8")
  fs.writeFileSync(path.join(workdir, "src", "index.ts"), "export {}\n", "utf8")
  fs.writeFileSync(path.join(workdir, "src", "notes.txt"), "search target lives here\n", "utf8")

  const storage = createStorage(path.join(root, "runtime.db"))
  const runtime = createRuntime({ storage })

  const readResult = await runtime.run({
    task: "read file notes.txt",
    workdir,
  })
  const listResult = await runtime.run({
    task: "list files",
    workdir,
  })
  const grepResult = await runtime.run({
    task: "search text target",
    workdir,
  })

  storage.close()

  assert.match(readResult.output, /hello inspect flow/)
  assert.match(listResult.output, /notes\.txt/)
  assert.match(listResult.output, /src\/index\.ts/)
  assert.match(grepResult.output, /src\/notes\.txt:1:search target lives here/)
})

test("tui shows read-only tool outputs for inspection tasks", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-tui-inspect-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(path.join(workdir, "src"), { recursive: true })
  fs.writeFileSync(path.join(workdir, "src", "notes.txt"), "search target lives here\n", "utf8")

  const storage = createStorage(path.join(root, "runtime.db"))
  const stdin = new PassThrough()
  const stdout = new PassThrough()
  let output = ""
  stdout.setEncoding("utf8")
  stdout.on("data", (chunk) => {
    output += chunk
  })

  stdin.end("search text target\n/exit\n")

  await startTui({
    storage,
    workdir,
    stdin,
    stdout: stdout as unknown as NodeJS.WriteStream,
  })

  storage.close()

  assert.match(output, /tool\.started grep_text/)
  assert.match(output, /tool\.finished grep_text status=completed/)
  assert.match(output, /src\/notes\.txt:1:search target lives here/)
})

test("inspection tasks keep tool results even when memory notes are loaded", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-inspect-with-memory-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(path.join(workdir, "src"), { recursive: true })
  fs.writeFileSync(path.join(workdir, "src", "notes.txt"), "search target lives here\n", "utf8")

  const storage = createStorage(path.join(root, "runtime.db"))
  storage.addMemoryNote({
    scope: "project",
    content: "Prefer small focused files for search tasks",
  })
  const runtime = createRuntime({ storage })

  const result = await runtime.run({
    task: "search text target",
    workdir,
  })

  storage.close()

  assert.match(result.output, /src\/notes\.txt:1:search target lives here/)
  assert.doesNotMatch(result.output, /Prefer small focused files/)
})
