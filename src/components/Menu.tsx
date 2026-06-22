import { OBJECTIVES, type ObjectiveId } from '../data/objectives'
import { MODES, type GameMode } from '../types'
import { ObjectiveIcon } from './ObjectiveIcon'

interface MenuProps {
  onSelectMode: (mode: GameMode) => void
}

const TIMING_OBJECTIVES: ObjectiveId[] = ['dragon', 'voidgrubs', 'herald', 'baron']

const TIMING_INFO: Record<ObjectiveId, { spawn: string; note: string }> = {
  dragon: { spawn: '5:00', note: '5:00 respawn' },
  voidgrubs: { spawn: '5:00', note: 'One wave' },
  herald: { spawn: '6:00', note: '2nd at 13:45' },
  baron: { spawn: '20:00', note: '6:00 respawn' },
}

const MODE_ART: Record<GameMode, ObjectiveId | null> = {
  menu: null,
  smite: 'dragon',
  quiz: 'herald',
  tracker: 'baron',
}

export function Menu({ onSelectMode }: MenuProps) {
  return (
    <div className="menu mx-auto w-full max-w-7xl">
      <header className="menu-header px-2 sm:px-4">
        <div className="menu-hero-art" aria-hidden>
          <ObjectiveIcon id="dragon" size="hero" className="menu-hero-dragon" />
          <ObjectiveIcon id="baron" size="hero" className="menu-hero-baron" />
        </div>
        <div className="menu-badge">Jungle Training</div>
        <h1 className="menu-title">SMITE DIFF</h1>
        <p className="menu-subtitle">
          Master dragon, baron, herald, and smite timings like a Challenger jungler.
        </p>
      </header>

      <div className="mode-grid grid grid-cols-1 gap-4 md:gap-5 xl:grid-cols-3">
        {MODES.map((mode) => {
          const artId = MODE_ART[mode.id]
          return (
            <button
              key={mode.id}
              type="button"
              className="mode-card"
              onClick={() => onSelectMode(mode.id)}
            >
              {artId && (
                <div className="mode-card-art" aria-hidden>
                  <ObjectiveIcon id={artId} size="lg" />
                </div>
              )}
              <span className="mode-icon">{mode.icon}</span>
              <h2 className="mode-title">{mode.title}</h2>
              <p className="mode-desc">{mode.description}</p>
              <span className="mode-cta">Start training →</span>
            </button>
          )
        })}
      </div>

      <footer className="menu-footer px-1 sm:px-0">
        <div className="timing-ref">
          <h3>Quick Reference</h3>
          <div className="timing-grid grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {TIMING_OBJECTIVES.map((id) => (
              <div key={id} className="timing-item">
                <div className="timing-item-header">
                  <ObjectiveIcon id={id} size="sm" />
                  <span>{OBJECTIVES[id].shortName}</span>
                </div>
                <strong>{TIMING_INFO[id].spawn}</strong>
                <small>{TIMING_INFO[id].note}</small>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
