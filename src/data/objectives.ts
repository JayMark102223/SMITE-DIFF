export type ObjectiveId = 'dragon' | 'baron' | 'herald' | 'voidgrubs'

export interface ObjectiveConfig {
  id: ObjectiveId
  name: string
  shortName: string
  emoji: string
  color: string
  firstSpawn: number
  respawn: number
  maxHp: number
  smiteWindow: number
  description: string
  tips: string[]
}

export const OBJECTIVES: Record<ObjectiveId, ObjectiveConfig> = {
  dragon: {
    id: 'dragon',
    name: 'Elemental Dragon',
    shortName: 'Dragon',
    emoji: '🐉',
    color: '#e85d04',
    firstSpawn: 300,
    respawn: 300,
    maxHp: 3500,
    smiteWindow: 900,
    description: 'Spawns in the dragon pit at 5:00. Respawns 5 minutes after being slain.',
    tips: [
      'Leave camps ~30–45s before spawn when pathing from bot side.',
      'Track the kill timer in chat — type it immediately after secure.',
      'Infernal/Mountain drakes increase smite fight priority.',
    ],
  },
  baron: {
    id: 'baron',
    name: 'Baron Nashor',
    shortName: 'Baron',
    emoji: '🐍',
    color: '#7b2cbf',
    firstSpawn: 1200,
    respawn: 360,
    maxHp: 12600,
    smiteWindow: 900,
    description: 'Spawns at 20:00 in the Baron pit. Respawns 6 minutes after death.',
    tips: [
      'Baron is a 6-minute respawn — longer than dragon.',
      'Start clearing vision 1:00 before expected spawn.',
      'Only start Baron if you can finish before enemy arrives.',
    ],
  },
  herald: {
    id: 'herald',
    name: 'Rift Herald',
    shortName: 'Herald',
    emoji: '👁️',
    color: '#9d4edd',
    firstSpawn: 360,
    respawn: 465,
    maxHp: 8250,
    smiteWindow: 900,
    description: 'First Herald at 6:00. Second at 13:45 if the first was killed. Despawns at 19:45.',
    tips: [
      'Herald gives plate gold — secure before 14:00 for second charge.',
      'Herald despawn at 19:45; Baron replaces the pit at 20:00.',
      'Smite Herald when HP drops into your smite range.',
    ],
  },
  voidgrubs: {
    id: 'voidgrubs',
    name: 'Voidgrubs',
    shortName: 'Grubs',
    emoji: '🪱',
    color: '#2d6a4f',
    firstSpawn: 300,
    respawn: 0,
    maxHp: 2200,
    smiteWindow: 600,
    description: 'Three grubs spawn at 5:00 top side. One wave only — no respawn.',
    tips: [
      'Grubs spawn same time as dragon — choose which side to contest.',
      'Each grub gives a permanent void spawn on death.',
      'Smite the last grub if enemy jungler is nearby.',
    ],
  },
}

export const SMITE_TIERS = [
  { tier: 1, label: 'Tier 1', damage: 900 },
  { tier: 2, label: 'Tier 2', damage: 1000 },
  { tier: 3, label: 'Tier 3', damage: 1400 },
] as const

export type SmiteTier = (typeof SMITE_TIERS)[number]

export const SMITE_COOLDOWN = 90

export interface QuizQuestion {
  id: string
  prompt: string
  objectiveId: ObjectiveId
  correctAnswer: number
  hint?: string
}

export function formatGameTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function parseGameTime(input: string): number | null {
  const trimmed = input.trim()
  const match = trimmed.match(/^(\d+):(\d{1,2})$/)
  if (!match) return null
  const minutes = parseInt(match[1], 10)
  const secs = parseInt(match[2], 10)
  if (secs >= 60) return null
  return minutes * 60 + secs
}

export function generateQuizQuestions(count = 10): QuizQuestion[] {
  const questions: QuizQuestion[] = []
  const types = ['first_spawn', 'respawn_after_kill', 'second_herald'] as const

  for (let i = 0; i < count; i++) {
    const type = types[i % types.length]
    const objKeys = Object.keys(OBJECTIVES) as ObjectiveId[]
    const objId = objKeys[Math.floor(i / types.length) % objKeys.length]
    const obj = OBJECTIVES[objId]

    if (type === 'first_spawn') {
      questions.push({
        id: `q-${i}-first`,
        prompt: `When does the first ${obj.shortName} spawn?`,
        objectiveId: objId,
        correctAnswer: obj.firstSpawn,
        hint: obj.description,
      })
    } else if (type === 'respawn_after_kill' && obj.respawn > 0) {
      const killMin = 5 + Math.floor(Math.random() * 15)
      const killSec = Math.floor(Math.random() * 60)
      const killTime = killMin * 60 + killSec
      const respawnTime = killTime + obj.respawn
      questions.push({
        id: `q-${i}-respawn`,
        prompt: `${obj.shortName} was killed at ${formatGameTime(killTime)}. When does it respawn?`,
        objectiveId: objId,
        correctAnswer: respawnTime,
        hint: `${obj.shortName} respawns ${formatGameTime(obj.respawn)} after death.`,
      })
    } else if (type === 'second_herald' && objId === 'herald') {
      questions.push({
        id: `q-${i}-herald2`,
        prompt: 'First Rift Herald was killed. When does the second Herald spawn?',
        objectiveId: 'herald',
        correctAnswer: 825,
        hint: 'Second Herald always spawns at 13:45.',
      })
    } else {
      questions.push({
        id: `q-${i}-fallback`,
        prompt: `When does the first ${obj.shortName} spawn?`,
        objectiveId: objId,
        correctAnswer: obj.firstSpawn,
      })
    }
  }

  return questions
}
