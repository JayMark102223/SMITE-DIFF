import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { getDragonImage } from '../data/assets'
import { OBJECTIVES, SMITE_TIERS, type ObjectiveId, type SmiteTier } from '../data/objectives'
import { useSmiteTrainer, type SmiteResult } from '../hooks/useSmiteTrainer'
import { HpBar } from './HpBar'
import { ObjectiveIcon } from './ObjectiveIcon'

interface SmiteTrainerProps {
  onBack: () => void
}

const RESULT_MESSAGES: Record<NonNullable<SmiteResult>, { title: string; desc: string }> = {
  perfect: { title: 'Perfect Smite!', desc: 'Minimal overkill — enemy had no window to steal.' },
  good: { title: 'Secured!', desc: 'Objective taken. Could tighten timing slightly.' },
  early: { title: 'Too Early', desc: 'Smite did not kill — objective still alive.' },
  late: { title: 'Too Late', desc: 'Allies burned it down or you waited too long.' },
  stolen: { title: 'Stolen!', desc: 'Enemy jungler smited before you.' },
}

export function SmiteTrainer({ onBack }: SmiteTrainerProps) {
  const [objectiveId, setObjectiveId] = useState<ObjectiveId>('dragon')
  const [smiteTier, setSmiteTier] = useState<SmiteTier>(SMITE_TIERS[0])
  const [score, setScore] = useState({ perfect: 0, good: 0, fail: 0, total: 0 })
  const [dragonSeed, setDragonSeed] = useState(() => Math.floor(Math.random() * 5))

  const trainer = useSmiteTrainer(objectiveId, smiteTier.damage)
  const obj = OBJECTIVES[objectiveId]
  const dragonImage = objectiveId === 'dragon' ? getDragonImage(dragonSeed) : undefined

  const handleSmite = useCallback(() => {
    if (trainer.finished) return
    trainer.smite()
  }, [trainer])

  const handleReset = useCallback(() => {
    trainer.reset()
    if (objectiveId === 'dragon') {
      setDragonSeed((s) => s + 1)
    }
  }, [trainer, objectiveId])

  useEffect(() => {
    if (!trainer.result) return
    setScore((s) => ({
      perfect: s.perfect + (trainer.result === 'perfect' ? 1 : 0),
      good: s.good + (trainer.result === 'good' ? 1 : 0),
      fail: s.fail + (['early', 'late', 'stolen'].includes(trainer.result!) ? 1 : 0),
      total: s.total + 1,
    }))
  }, [trainer.result])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'd' || e.key === 'D' || e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        handleSmite()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleSmite])

  const smiteDmg = smiteTier.damage

  return (
    <div className="trainer smite-trainer w-full">
      <div className="trainer-top flex-col gap-2 sm:flex-row sm:gap-0">
        <button type="button" className="btn btn--ghost back-btn" onClick={onBack}>
          ← Back
        </button>
        <h2 className="section-title">Smite Trainer</h2>
        <div className="score-pill">
          {score.perfect + score.good}/{score.total} secured
        </div>
      </div>

      <div className="trainer-config w-full">
        <div className="config-group w-full sm:w-auto">
          <label>Objective</label>
          <div className="objective-tabs grid grid-cols-2 sm:flex">
            {(Object.keys(OBJECTIVES) as ObjectiveId[]).map((id) => (
              <button
                key={id}
                type="button"
                className={`obj-tab ${objectiveId === id ? 'obj-tab--active' : ''}`}
                style={{ '--obj-color': OBJECTIVES[id].color } as CSSProperties}
                onClick={() => setObjectiveId(id)}
              >
                <ObjectiveIcon id={id} size="sm" />
                {OBJECTIVES[id].shortName}
              </button>
            ))}
          </div>
        </div>
        <div className="config-group w-full sm:w-auto">
          <label>Smite Tier</label>
          <div className="toggle-row grid grid-cols-1 sm:flex">
            {SMITE_TIERS.map((tier) => (
              <button
                key={tier.tier}
                type="button"
                className={`toggle-btn ${smiteTier.tier === tier.tier ? 'toggle-btn--active' : ''}`}
                onClick={() => setSmiteTier(tier)}
              >
                {tier.label} ({tier.damage})
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pit-stage">
        <div className="pit-objective-wrap">
          <ObjectiveIcon
            id={objectiveId}
            dragonImage={dragonImage}
            size="hero"
            className="pit-objective"
            alt={obj.name}
          />
        </div>

        <HpBar
          hp={trainer.hp}
          maxHp={trainer.maxHp}
          hpPercent={trainer.hpPercent}
          smiteDmg={smiteDmg}
          inSmiteRange={trainer.inSmiteRange && !trainer.finished}
          onSmite={handleSmite}
          smiteDisabled={trainer.finished}
        />

        {trainer.enemyPresent && !trainer.finished && (
          <p className="pit-status pit-status--warn">Enemy jungler nearby</p>
        )}

        {trainer.inSmiteRange && !trainer.finished && (
          <p className="pit-status pit-status--smite">In range — press D or F to smite</p>
        )}

        {trainer.enemyPresent && trainer.enemySmiteIn !== null && !trainer.finished && (
          <p className="pit-status pit-status--timer">
            Enemy smite in ~{trainer.enemySmiteIn.toFixed(1)}s
          </p>
        )}

        {trainer.result && (
          <div className={`pit-result pit-result--${trainer.result}`}>
            <strong>{RESULT_MESSAGES[trainer.result].title}</strong>
            <p>{RESULT_MESSAGES[trainer.result].desc}</p>
            <button type="button" className="btn btn--primary" onClick={handleReset}>
              Next Attempt
            </button>
          </div>
        )}
      </div>

      <div className="tips-plain">
        <h4>Tips for {obj.shortName}</h4>
        <ul>
          {obj.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
