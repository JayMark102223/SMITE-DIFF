import { useCallback, useEffect, useRef, useState } from 'react'
import { OBJECTIVES, type ObjectiveId } from '../data/objectives'

export type SmiteResult = 'perfect' | 'good' | 'early' | 'late' | 'stolen' | null

interface SmiteState {
  hp: number
  maxHp: number
  objectiveId: ObjectiveId
  smiteDmg: number
  enemyPresent: boolean
  result: SmiteResult
  allyDps: number
  enemySmiteIn: number | null
}

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min)
}

export function useSmiteTrainer(objectiveId: ObjectiveId, smiteDmg: number) {
  const obj = OBJECTIVES[objectiveId]

  const [state, setState] = useState<SmiteState>(() => ({
    hp: obj.maxHp,
    maxHp: obj.maxHp,
    objectiveId,
    smiteDmg,
    enemyPresent: Math.random() > 0.4,
    result: null,
    allyDps: randomBetween(180, 320),
    enemySmiteIn: null,
  }))

  const finished = state.result !== null
  const intervalRef = useRef<number>(0)

  const reset = useCallback(() => {
    const enemyPresent = Math.random() > 0.35
    setState({
      hp: obj.maxHp,
      maxHp: obj.maxHp,
      objectiveId,
      smiteDmg,
      enemyPresent,
      result: null,
      allyDps: randomBetween(180, 320),
      enemySmiteIn: enemyPresent ? randomBetween(3, 12) : null,
    })
  }, [obj.maxHp, objectiveId, smiteDmg])

  useEffect(() => {
    reset()
  }, [objectiveId, smiteDmg, reset])

  useEffect(() => {
    if (finished) return

    intervalRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.result !== null) return prev

        let enemySmiteIn = prev.enemySmiteIn

        if (enemySmiteIn !== null) {
          enemySmiteIn -= 0.05
          if (enemySmiteIn <= 0) {
            if (prev.hp > 0) {
              return { ...prev, hp: 0, result: 'stolen', enemySmiteIn: 0 }
            }
          }
        }

        const newHp = Math.max(0, prev.hp - prev.allyDps * 0.05)
        if (newHp <= 0 && prev.result === null) {
          return { ...prev, hp: 0, result: 'late', enemySmiteIn }
        }
        return { ...prev, hp: newHp, enemySmiteIn }
      })
    }, 50)

    return () => clearInterval(intervalRef.current)
  }, [finished])

  const smite = useCallback(() => {
    setState((prev) => {
      if (prev.result !== null) return prev

      const hpAfter = prev.hp - smiteDmg

      if (hpAfter > 0) {
        return { ...prev, result: 'early' }
      }

      const overkill = Math.abs(hpAfter)
      if (overkill <= smiteDmg * 0.15) {
        return { ...prev, hp: 0, result: 'perfect' }
      }
      if (overkill <= smiteDmg * 0.4) {
        return { ...prev, hp: 0, result: 'good' }
      }
      return { ...prev, hp: 0, result: 'late' }
    })
  }, [smiteDmg])

  const hpPercent = (state.hp / state.maxHp) * 100
  const inSmiteRange = state.hp <= smiteDmg && state.hp > 0
  const optimalSmiteHp = smiteDmg * 0.85

  return {
    ...state,
    smiteDmg,
    hpPercent,
    inSmiteRange,
    optimalSmiteHp,
    finished,
    smite,
    reset,
  }
}
