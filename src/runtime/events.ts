import type { RuntimeEvent } from "../contracts/events.ts"

export type RuntimeEventListener = (event: RuntimeEvent) => void

export function createRuntimeEventBus() {
  const listeners = new Set<RuntimeEventListener>()

  return {
    subscribe(listener: RuntimeEventListener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    publish(event: RuntimeEvent) {
      for (const listener of listeners) {
        listener(event)
      }
    },
  }
}
