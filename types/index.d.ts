export type Usage = { percent: number; used: number; max: number }

declare module 'claude-code' {
  interface PluginState {
    'context-bar': { usage: Usage | null }
  }
}
