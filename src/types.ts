export type GameMode = 'menu' | 'smite' | 'quiz' | 'tracker'

export interface ModeInfo {
  id: GameMode
  title: string
  description: string
  icon: string
}

export const MODES: ModeInfo[] = [
  {
    id: 'smite',
    title: 'Smite Trainer',
    description: 'Practice last-hitting objectives. Press D or F when HP enters smite range.',
    icon: '⚔️',
  },
  {
    id: 'quiz',
    title: 'Spawn Timer Quiz',
    description: 'Drill spawn and respawn timings for Dragon, Baron, Herald, and Grubs.',
    icon: '⏱️',
  },
  {
    id: 'tracker',
    title: 'Live Objective Tracker',
    description: 'Run a simulated game clock. Mark kills and track the next spawn.',
    icon: '🗺️',
  },
]
