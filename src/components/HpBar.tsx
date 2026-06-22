import { ASSETS } from '../data/assets'
import hpBarFrame from '../assets/hp-bar-frame.svg'

interface HpBarProps {
  hp: number
  maxHp: number
  hpPercent: number
  smiteDmg: number
  inSmiteRange?: boolean
  onSmite?: () => void
  smiteDisabled?: boolean
}

export function HpBar({
  hp,
  maxHp,
  hpPercent,
  smiteDmg,
  inSmiteRange,
  onSmite,
  smiteDisabled,
}: HpBarProps) {
  const smitePercent = Math.min(100, (smiteDmg / maxHp) * 100)

  return (
    <>
      <div className="pit-hud">
        <div className={`hp-bar-widget ${inSmiteRange ? 'hp-bar-widget--smite-ready' : ''}`}>
          <img src={hpBarFrame} alt="" className="hp-bar-widget__frame" draggable={false} />

          <div className="hp-bar-widget__track">
            <div className="hp-bar-widget__fill" style={{ width: `${hpPercent}%` }} />
            <div
              className="hp-bar-widget__smite-line"
              style={{ left: `${smitePercent}%` }}
              title={`Smite kills at ${smiteDmg.toLocaleString()} HP`}
            />
            <div className="hp-bar-widget__shine" style={{ width: `${hpPercent}%` }} />
          </div>

          <div className="hp-bar-widget__text">
            <span className="hp-bar-widget__hp">
              {Math.ceil(hp).toLocaleString()}
              <span className="hp-bar-widget__sep"> / </span>
              {maxHp.toLocaleString()}
            </span>
            <span className="hp-bar-widget__smite-label">Smite {smiteDmg.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        className={`smite-spell ${inSmiteRange ? 'smite-spell--ready' : ''}`}
        onClick={onSmite}
        disabled={smiteDisabled}
        title={`Smite (${smiteDmg}) — press D or F`}
      >
        <img src={ASSETS.smite} alt="Smite" className="smite-spell__img" draggable={false} />
        <span className="smite-spell__keys" aria-hidden>
          <kbd>D</kbd>
          <span className="smite-spell__sep">/</span>
          <kbd>F</kbd>
        </span>
        <span className="smite-spell__hint">Press to smite</span>
      </button>
    </>
  )
}
