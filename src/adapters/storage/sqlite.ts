import fs from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import { DatabaseSync } from "node:sqlite"

import type { MemoryNoteRow, PatchRow, SessionRow, ToolCallRow } from "../../contracts/types.ts"

type AddMemoryNoteInput = {
  scope: string
  content: string
}

export function createStorage(file: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec("PRAGMA busy_timeout = 5000")
  db.exec("PRAGMA foreign_keys = ON")
  try {
    db.exec("PRAGMA journal_mode = WAL")
  } catch {
    // Another short-lived CLI process may already be initializing the same DB.
    // Keep the starter resilient instead of failing the whole run.
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      task TEXT NOT NULL,
      workdir TEXT NOT NULL,
      status TEXT NOT NULL,
      output TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS turns (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      step INTEGER NOT NULL,
      kind TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tool_calls (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      turn_id TEXT NOT NULL,
      tool_name TEXT NOT NULL,
      status TEXT NOT NULL,
      input_json TEXT NOT NULL,
      output_json TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patches (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      tool_call_id TEXT NOT NULL,
      file_path TEXT NOT NULL,
      change_type TEXT NOT NULL,
      before_hash TEXT NOT NULL,
      after_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS memory_notes (
      id TEXT PRIMARY KEY,
      scope TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `)

  const now = () => Date.now()
  const id = () => crypto.randomUUID()

  return {
    close() {
      db.close()
    },

    createSession(input: { task: string; workdir: string }) {
      const row = {
        id: id(),
        task: input.task,
        workdir: input.workdir,
        status: "running",
        output: "",
        createdAt: now(),
        updatedAt: now(),
      } satisfies SessionRow
      db.prepare(
        "INSERT INTO sessions (id, task, workdir, status, output, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      ).run(row.id, row.task, row.workdir, row.status, row.output, row.createdAt, row.updatedAt)
      return row
    },

    updateSession(input: { id: string; status: SessionRow["status"]; output: string }) {
      const updatedAt = now()
      db.prepare("UPDATE sessions SET status = ?, output = ?, updated_at = ? WHERE id = ?").run(
        input.status,
        input.output,
        updatedAt,
        input.id,
      )
    },

    getSession(sessionId: string): SessionRow | undefined {
      const row = db
        .prepare("SELECT id, task, workdir, status, output, created_at, updated_at FROM sessions WHERE id = ?")
        .get(sessionId) as
        | {
            id: string
            task: string
            workdir: string
            status: SessionRow["status"]
            output: string
            created_at: number
            updated_at: number
          }
        | undefined
      if (!row) return
      return {
        id: row.id,
        task: row.task,
        workdir: row.workdir,
        status: row.status,
        output: row.output,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }
    },

    listSessions(): SessionRow[] {
      const rows = db
        .prepare("SELECT id, task, workdir, status, output, created_at, updated_at FROM sessions ORDER BY created_at DESC")
        .all() as Array<{
        id: string
        task: string
        workdir: string
        status: SessionRow["status"]
        output: string
        created_at: number
        updated_at: number
      }>
      return rows.map((row) => ({
        id: row.id,
        task: row.task,
        workdir: row.workdir,
        status: row.status,
        output: row.output,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }))
    },

    getLatestSession(): SessionRow | undefined {
      const row = db
        .prepare(
          "SELECT id, task, workdir, status, output, created_at, updated_at FROM sessions ORDER BY created_at DESC, updated_at DESC, id DESC LIMIT 1",
        )
        .get() as
        | {
            id: string
            task: string
            workdir: string
            status: SessionRow["status"]
            output: string
            created_at: number
            updated_at: number
          }
        | undefined
      if (!row) return
      return {
        id: row.id,
        task: row.task,
        workdir: row.workdir,
        status: row.status,
        output: row.output,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }
    },

    addTurn(input: { sessionId: string; step: number; kind: string; data: unknown }) {
      const row = {
        id: id(),
        sessionId: input.sessionId,
        step: input.step,
        kind: input.kind,
        dataJson: JSON.stringify(input.data),
        createdAt: now(),
      }
      db.prepare("INSERT INTO turns (id, session_id, step, kind, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
        row.id,
        row.sessionId,
        row.step,
        row.kind,
        row.dataJson,
        row.createdAt,
      )
      return row
    },

    addToolCall(input: { sessionId: string; turnId: string; toolName: string; payload: unknown }) {
      const row = {
        id: id(),
        sessionId: input.sessionId,
        turnId: input.turnId,
        toolName: input.toolName,
        status: "running",
        inputJson: JSON.stringify(input.payload),
        outputJson: "",
        createdAt: now(),
        updatedAt: now(),
      } satisfies ToolCallRow
      db.prepare(
        "INSERT INTO tool_calls (id, session_id, turn_id, tool_name, status, input_json, output_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ).run(
        row.id,
        row.sessionId,
        row.turnId,
        row.toolName,
        row.status,
        row.inputJson,
        row.outputJson,
        row.createdAt,
        row.updatedAt,
      )
      return row
    },

    finishToolCall(input: { id: string; status: ToolCallRow["status"]; output: unknown }) {
      db.prepare("UPDATE tool_calls SET status = ?, output_json = ?, updated_at = ? WHERE id = ?").run(
        input.status,
        JSON.stringify(input.output),
        now(),
        input.id,
      )
    },

    listToolCalls(sessionId: string): ToolCallRow[] {
      const rows = db
        .prepare(
          "SELECT id, session_id, turn_id, tool_name, status, input_json, output_json, created_at, updated_at FROM tool_calls WHERE session_id = ? ORDER BY created_at ASC",
        )
        .all(sessionId) as Array<{
        id: string
        session_id: string
        turn_id: string
        tool_name: string
        status: ToolCallRow["status"]
        input_json: string
        output_json: string
        created_at: number
        updated_at: number
      }>
      return rows.map((row) => ({
        id: row.id,
        sessionId: row.session_id,
        turnId: row.turn_id,
        toolName: row.tool_name,
        status: row.status,
        inputJson: row.input_json,
        outputJson: row.output_json,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }))
    },

    addPatch(input: Omit<PatchRow, "id" | "createdAt">) {
      const row = {
        id: id(),
        ...input,
        createdAt: now(),
      } satisfies PatchRow
      db.prepare(
        "INSERT INTO patches (id, session_id, tool_call_id, file_path, change_type, before_hash, after_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      ).run(
        row.id,
        row.sessionId,
        row.toolCallId,
        row.filePath,
        row.changeType,
        row.beforeHash,
        row.afterHash,
        row.createdAt,
      )
      return row
    },

    listPatches(sessionId: string): PatchRow[] {
      const rows = db
        .prepare(
          "SELECT id, session_id, tool_call_id, file_path, change_type, before_hash, after_hash, created_at FROM patches WHERE session_id = ? ORDER BY created_at ASC",
        )
        .all(sessionId) as Array<{
        id: string
        session_id: string
        tool_call_id: string
        file_path: string
        change_type: PatchRow["changeType"]
        before_hash: string
        after_hash: string
        created_at: number
      }>
      return rows.map((row) => ({
        id: row.id,
        sessionId: row.session_id,
        toolCallId: row.tool_call_id,
        filePath: row.file_path,
        changeType: row.change_type,
        beforeHash: row.before_hash,
        afterHash: row.after_hash,
        createdAt: row.created_at,
      }))
    },

    addMemoryNote(input: AddMemoryNoteInput): MemoryNoteRow {
      const row = {
        id: id(),
        scope: input.scope,
        content: input.content,
        createdAt: now(),
      } satisfies MemoryNoteRow
      db.prepare("INSERT INTO memory_notes (id, scope, content, created_at) VALUES (?, ?, ?, ?)").run(
        row.id,
        row.scope,
        row.content,
        row.createdAt,
      )
      return row
    },

    searchMemoryNotes(query: string): MemoryNoteRow[] {
      const words = query
        .toLowerCase()
        .split(/[^a-z0-9\u4e00-\u9fa5]+/i)
        .filter(Boolean)
      const rows = db
        .prepare("SELECT id, scope, content, created_at FROM memory_notes ORDER BY created_at DESC")
        .all() as Array<{ id: string; scope: string; content: string; created_at: number }>
      const scored = rows
        .map((row) => {
          const score = words.reduce((sum, word) => sum + (row.content.toLowerCase().includes(word) ? 1 : 0), 0)
          return { row, score }
        })
        .filter((item) => item.score > 0 || words.length === 0)
        .sort((a, b) => b.score - a.score || b.row.created_at - a.row.created_at)
      return scored.map((item) => ({
        id: item.row.id,
        scope: item.row.scope,
        content: item.row.content,
        createdAt: item.row.created_at,
      }))
    },
  }
}

export type Storage = ReturnType<typeof createStorage>
