import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { executeTool } from "../src/runtime/tool/builtin.ts"

test("read_file returns the contents of an existing file inside the workdir", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-read-file-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(workdir, { recursive: true })
  fs.writeFileSync(path.join(workdir, "notes.txt"), "hello from read tool", "utf8")

  const result = executeTool(
    "read_file",
    {
      path: "notes.txt",
    },
    { workdir },
  )

  assert.equal(result.output, "hello from read tool")
  assert.deepEqual(result.patches, [])
})

test("list_files returns relative paths from the current workdir", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-list-files-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(path.join(workdir, "src"), { recursive: true })
  fs.writeFileSync(path.join(workdir, "README.md"), "# demo\n", "utf8")
  fs.writeFileSync(path.join(workdir, "src", "index.ts"), "export {}\n", "utf8")

  const result = executeTool(
    "list_files",
    {},
    { workdir },
  )

  assert.equal(result.patches.length, 0)
  assert.match(result.output, /README\.md/)
  assert.match(result.output, /src\/index\.ts/)
})

test("grep_text finds plain text matches across files in the workdir", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "runtime-grep-text-"))
  const workdir = path.join(root, "work")
  fs.mkdirSync(path.join(workdir, "src"), { recursive: true })
  fs.writeFileSync(path.join(workdir, "README.md"), "runtime starter demo\n", "utf8")
  fs.writeFileSync(path.join(workdir, "src", "notes.txt"), "search target lives here\n", "utf8")
  fs.writeFileSync(path.join(workdir, "src", "other.txt"), "no match\n", "utf8")

  const result = executeTool(
    "grep_text",
    {
      query: "target",
    },
    { workdir },
  )

  assert.equal(result.patches.length, 0)
  assert.match(result.output, /src\/notes\.txt:1:search target lives here/)
  assert.doesNotMatch(result.output, /README\.md/)
  assert.doesNotMatch(result.output, /other\.txt/)
})
