import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"

import type { ToolContext, ToolResult } from "../../contracts/types.ts"

type Tool = {
  name: string
  execute(input: Record<string, unknown>, ctx: ToolContext): ToolResult
}

function hash(text: string) {
  return crypto.createHash("sha256").update(text).digest("hex")
}

function ensureInside(root: string, target: string) {
  const full = path.resolve(root, target)
  const rel = path.relative(root, full)
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Path escapes workdir: ${target}`)
  }
  return full
}

function listRelativeFiles(root: string, start: string, acc: string[]) {
  const entries = fs.readdirSync(start, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(start, entry.name)
    if (entry.isDirectory()) {
      listRelativeFiles(root, full, acc)
      continue
    }
    if (entry.isFile()) {
      acc.push(path.relative(root, full).split(path.sep).join("/"))
    }
  }
}

function grepRelativeFiles(root: string, start: string, query: string, acc: string[]) {
  const entries = fs.readdirSync(start, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(start, entry.name)
    if (entry.isDirectory()) {
      grepRelativeFiles(root, full, query, acc)
      continue
    }
    if (!entry.isFile()) {
      continue
    }

    const relative = path.relative(root, full).split(path.sep).join("/")
    const content = fs.readFileSync(full, "utf8")
    const lines = content.split("\n")
    lines.forEach((line, index) => {
      if (line.includes(query)) {
        acc.push(`${relative}:${index + 1}:${line}`)
      }
    })
  }
}

const writeFileTool: Tool = {
  name: "write_file",
  execute(input, ctx) {
    const filePath = String(input.path ?? "")
    const content = String(input.content ?? "")
    const full = ensureInside(ctx.workdir, filePath)
    fs.mkdirSync(path.dirname(full), { recursive: true })

    const exists = fs.existsSync(full)
    const before = exists ? fs.readFileSync(full, "utf8") : ""
    fs.writeFileSync(full, content, "utf8")
    const after = fs.readFileSync(full, "utf8")

    return {
      output: `Wrote ${filePath}`,
      patches: [
        {
          filePath,
          changeType: exists ? "updated" : "created",
          beforeHash: exists ? hash(before) : "",
          afterHash: hash(after),
        },
      ],
    }
  },
}

const readFileTool: Tool = {
  name: "read_file",
  execute(input, ctx) {
    const filePath = String(input.path ?? "")
    const full = ensureInside(ctx.workdir, filePath)
    const content = fs.readFileSync(full, "utf8")

    return {
      output: content,
      patches: [],
    }
  },
}

const listFilesTool: Tool = {
  name: "list_files",
  execute(input, ctx) {
    const target = String(input.path ?? ".")
    const full = ensureInside(ctx.workdir, target)
    const files: string[] = []
    listRelativeFiles(ctx.workdir, full, files)

    return {
      output: files.sort().join("\n"),
      patches: [],
    }
  },
}

const grepTextTool: Tool = {
  name: "grep_text",
  execute(input, ctx) {
    const target = String(input.path ?? ".")
    const query = String(input.query ?? "")
    const full = ensureInside(ctx.workdir, target)
    const matches: string[] = []
    grepRelativeFiles(ctx.workdir, full, query, matches)

    return {
      output: matches.join("\n"),
      patches: [],
    }
  },
}

const tools = new Map<string, Tool>([
  [writeFileTool.name, writeFileTool],
  [readFileTool.name, readFileTool],
  [listFilesTool.name, listFilesTool],
  [grepTextTool.name, grepTextTool],
])

export function executeTool(name: string, input: Record<string, unknown>, ctx: ToolContext): ToolResult {
  const tool = tools.get(name)
  if (!tool) throw new Error(`Unknown tool: ${name}`)
  return tool.execute(input, ctx)
}
