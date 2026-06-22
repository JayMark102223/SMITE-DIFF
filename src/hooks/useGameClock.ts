import { useCallback, useEffect, useRef, useState } from 'react'

export function useGameClock(speed = 1, autoStart = false) {
  const [gameTime, setGameTime] = useState(0)
  const [running, setRunning] = useState(autoStart)
  const lastTick = useRef<number | null>(null)
  const rafId = useRef<number>(0)

  const tick = useCallback(
    (now: number) => {
      if (lastTick.current !== null) {
        const delta = (now - lastTick.current) / 1000
        setGameTime((t) => t + delta * speed)
      }
      lastTick.current = now
      rafId.current = requestAnimationFrame(tick)
    },
    [speed],
  )

  useEffect(() => {
    if (running) {
      lastTick.current = null
      rafId.current = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(rafId.current)
      lastTick.current = null
    }
    return () => cancelAnimationFrame(rafId.current)
  }, [running, tick])

  const start = useCallback(() => setRunning(true), [])
  const pause = useCallback(() => setRunning(false), [])
  const reset = useCallback(() => {
    setGameTime(0)
    setRunning(false)
  }, [])
  const setTime = useCallback((seconds: number) => setGameTime(seconds), [])

  return { gameTime, running, start, pause, reset, setTime, setRunning }
}
