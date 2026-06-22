import { formatGameTime } from '../data/objectives'

interface GameClockProps {
  gameTime: number
  running: boolean
  onStart: () => void
  onPause: () => void
  onReset: () => void
  speed?: number
  onSpeedChange?: (speed: number) => void
  compact?: boolean
}

export function GameClock({
  gameTime,
  running,
  onStart,
  onPause,
  onReset,
  speed = 1,
  onSpeedChange,
  compact = false,
}: GameClockProps) {
  const minutes = Math.floor(gameTime / 60)
  const seconds = Math.floor(gameTime % 60)
  const isLateGame = minutes >= 20

  return (
    <div className={`game-clock ${compact ? 'game-clock--compact' : ''}`}>
      <div className={`clock-display ${isLateGame ? 'clock-display--late' : ''}`}>
        <span className="clock-minutes">{minutes}</span>
        <span className="clock-separator">:</span>
        <span className="clock-seconds">{seconds.toString().padStart(2, '0')}</span>
      </div>
      {!compact && <span className="clock-label">Game Time</span>}

      <div className="clock-controls">
        {running ? (
          <button type="button" className="btn btn--ghost" onClick={onPause}>
            Pause
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={onStart}>
            {gameTime > 0 ? 'Resume' : 'Start'}
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={onReset}>
          Reset
        </button>
        {onSpeedChange && (
          <select
            className="speed-select"
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
          >
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={5}>5×</option>
            <option value={10}>10×</option>
          </select>
        )}
      </div>
    </div>
  )
}

export function formatClock(seconds: number) {
  return formatGameTime(Math.floor(seconds))
}
