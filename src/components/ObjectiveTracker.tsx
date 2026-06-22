import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  OBJECTIVES,
  formatGameTime,
  type ObjectiveId,
} from '../data/objectives'
import { useGameClock } from '../hooks/useGameClock'
import { GameClock } from './GameClock'
import { ObjectiveIcon } from './ObjectiveIcon'

interface ObjectiveTrackerProps {
  onBack: () => void
}

interface TrackedObjective {
  id: ObjectiveId
  nextSpawn: number | null
  lastKill: number | null
  killCount: number
  alive: boolean
}

function initObjectives(): TrackedObjective[] {
  return (Object.keys(OBJECTIVES) as ObjectiveId[]).map((id) => ({
    id,
    nextSpawn: OBJECTIVES[id].firstSpawn,
    lastKill: null,
    killCount: 0,
    alive: false,
  }))
}

export function ObjectiveTracker({ onBack }: ObjectiveTrackerProps) {
  const [speed, setSpeed] = useState(5)
  const { gameTime, running, start, pause, reset, setTime } = useGameClock(speed)
  const [objectives, setObjectives] = useState<TrackedObjective[]>(initObjectives)
  const [alerts, setAlerts] = useState<string[]>([])

  const addAlert = useCallback((msg: string) => {
    setAlerts((a) => [msg, ...a].slice(0, 8))
  }, [])

  useEffect(() => {
    setObjectives((prev) =>
      prev.map((obj) => {
        const config = OBJECTIVES[obj.id]
        if (obj.alive) return obj
        if (obj.nextSpawn !== null && gameTime >= obj.nextSpawn) {
          addAlert(`${config.emoji} ${config.shortName} has SPAWNED at ${formatGameTime(Math.floor(gameTime))}`)
          return { ...obj, alive: true }
        }
        return obj
      }),
    )
  }, [gameTime, addAlert])

  const markKilled = (id: ObjectiveId) => {
    const config = OBJECTIVES[id]
    setObjectives((prev) =>
      prev.map((obj) => {
        if (obj.id !== id || !obj.alive) return obj

        const killTime = Math.floor(gameTime)
        let nextSpawn: number | null = null

        if (id === 'herald' && obj.killCount === 0) {
          nextSpawn = 825
        } else if (config.respawn > 0) {
          nextSpawn = killTime + config.respawn
        }

        addAlert(
          `${config.emoji} ${config.shortName} killed at ${formatGameTime(killTime)}` +
            (nextSpawn ? ` → respawns ${formatGameTime(nextSpawn)}` : ''),
        )

        return {
          ...obj,
          alive: false,
          lastKill: killTime,
          killCount: obj.killCount + 1,
          nextSpawn,
        }
      }),
    )
  }

  const jumpToTime = (seconds: number) => {
    setTime(seconds)
    setObjectives(initObjectives())
    setAlerts([])
  }

  const upcoming = useMemo(() => {
    return objectives
      .filter((o) => o.nextSpawn !== null && !o.alive)
      .sort((a, b) => (a.nextSpawn ?? 0) - (b.nextSpawn ?? 0))
  }, [objectives])

  return (
    <div className="tracker">
      <div className="trainer-top">
        <button type="button" className="btn btn--ghost back-btn" onClick={onBack}>
          ← Back
        </button>
        <h2 className="section-title">Live Objective Tracker</h2>
      </div>

      <p className="tracker-intro">
        Run the game clock, watch for spawn alerts, and mark objectives when your team secures them.
        Practice tracking respawn timers in real time.
      </p>

      <div className="tracker-layout">
        <div className="tracker-main">
          <GameClock
            gameTime={gameTime}
            running={running}
            onStart={start}
            onPause={pause}
            onReset={() => {
              reset()
              setObjectives(initObjectives())
              setAlerts([])
            }}
            speed={speed}
            onSpeedChange={setSpeed}
          />

          <div className="jump-buttons">
            <span>Jump to:</span>
            {[
              { label: '5:00', time: 300 },
              { label: '6:00', time: 360 },
              { label: '13:45', time: 825 },
              { label: '20:00', time: 1200 },
            ].map(({ label, time }) => (
              <button
                key={label}
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => jumpToTime(time - 15)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="objective-board">
            {(Object.keys(OBJECTIVES) as ObjectiveId[]).map((id) => {
              const config = OBJECTIVES[id]
              const tracked = objectives.find((o) => o.id === id)!
              const timeUntil =
                tracked.nextSpawn !== null && !tracked.alive
                  ? tracked.nextSpawn - gameTime
                  : null

              return (
                <div
                  key={id}
                  className={`obj-card ${tracked.alive ? 'obj-card--alive' : ''}`}
                  style={{ '--obj-color': config.color } as CSSProperties}
                >
                  <div className="obj-card-header">
                    <ObjectiveIcon id={id} size="md" className="obj-card-icon" />
                    <div>
                      <strong>{config.shortName}</strong>
                      <span className="obj-status">
                        {tracked.alive ? 'ALIVE' : tracked.killCount > 0 ? 'Dead' : 'Not spawned'}
                      </span>
                    </div>
                  </div>

                  <div className="obj-card-info">
                    {tracked.alive ? (
                      <span className="spawn-now">In pit now!</span>
                    ) : tracked.nextSpawn !== null ? (
                      <>
                        <span>Next spawn: {formatGameTime(tracked.nextSpawn)}</span>
                        {timeUntil !== null && timeUntil > 0 && (
                          <span className="countdown">in {formatGameTime(Math.ceil(timeUntil))}</span>
                        )}
                      </>
                    ) : (
                      <span className="no-respawn">No respawn</span>
                    )}
                    {tracked.lastKill !== null && (
                      <span className="last-kill">Last kill: {formatGameTime(tracked.lastKill)}</span>
                    )}
                  </div>

                  {tracked.alive && (
                    <button
                      type="button"
                      className="btn btn--kill"
                      onClick={() => markKilled(id)}
                    >
                      Mark Killed
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <aside className="tracker-sidebar panel-glass">
          <h3>Spawn Alerts</h3>
          <div className="alert-log">
            {alerts.length === 0 ? (
              <p className="alert-empty">Start the clock — alerts appear here when objectives spawn.</p>
            ) : (
              alerts.map((alert, i) => (
                <div key={i} className={`alert-item ${i === 0 ? 'alert-item--new' : ''}`}>
                  {alert}
                </div>
              ))
            )}
          </div>

          {upcoming.length > 0 && (
            <div className="upcoming-panel">
              <h4>Upcoming</h4>
              {upcoming.map((obj) => (
                <div key={obj.id} className="upcoming-item">
                  <span className="upcoming-item-label">
                    <ObjectiveIcon id={obj.id} size="sm" />
                    {OBJECTIVES[obj.id].shortName}
                  </span>
                  <strong>{formatGameTime(obj.nextSpawn!)}</strong>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
