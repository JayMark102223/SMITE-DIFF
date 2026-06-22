import { useState, type CSSProperties } from 'react'
import {
  OBJECTIVES,
  formatGameTime,
  generateQuizQuestions,
  parseGameTime,
  type QuizQuestion,
} from '../data/objectives'
import { ObjectiveIcon } from './ObjectiveIcon'

interface TimerQuizProps {
  onBack: () => void
}

export function TimerQuiz({ onBack }: TimerQuizProps) {
  const [questions] = useState<QuizQuestion[]>(() => generateQuizQuestions(10))
  const [current, setCurrent] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [score, setScore] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [finished, setFinished] = useState(false)

  const question = questions[current]
  const obj = OBJECTIVES[question.objectiveId]

  const submit = () => {
    const parsed = parseGameTime(answer)
    if (parsed === null) return

    const diff = Math.abs(parsed - question.correctAnswer)
    const correct = diff <= 5

    setFeedback(correct ? 'correct' : 'wrong')
    if (correct) setScore((s) => s + 1)
  }

  const next = () => {
    if (current + 1 >= questions.length) {
      setFinished(true)
      return
    }
    setCurrent((c) => c + 1)
    setAnswer('')
    setFeedback(null)
    setShowHint(false)
  }

  const restart = () => {
    window.location.reload()
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div className="quiz">
        <div className="trainer-top">
          <button type="button" className="btn btn--ghost back-btn" onClick={onBack}>
            ← Back
          </button>
          <h2 className="section-title">Quiz Complete</h2>
        </div>
        <div className="quiz-result">
          <div className="quiz-score-circle">
            <span className="quiz-score-num">{score}</span>
            <span className="quiz-score-den">/ {questions.length}</span>
          </div>
          <p className="quiz-score-label">
            {pct >= 90 ? 'Challenger timing!' : pct >= 70 ? 'Solid — keep drilling.' : 'Review spawn timers and retry.'}
          </p>
          <div className="quiz-actions">
            <button type="button" className="btn btn--primary" onClick={restart}>
              Retry Quiz
            </button>
            <button type="button" className="btn btn--ghost" onClick={onBack}>
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="quiz">
      <div className="trainer-top">
        <button type="button" className="btn btn--ghost back-btn" onClick={onBack}>
          ← Back
        </button>
        <h2 className="section-title">Spawn Timer Quiz</h2>
        <div className="score-pill">
          {score}/{current + (feedback ? 1 : 0)} correct
        </div>
      </div>

      <div className="quiz-progress">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`progress-dot ${i < current ? 'progress-dot--done' : ''} ${i === current ? 'progress-dot--active' : ''}`}
          />
        ))}
      </div>

      <div
        className="quiz-card"
        style={{ '--obj-color': obj.color } as CSSProperties}
      >
        <span className="quiz-objective-badge">
          <ObjectiveIcon id={question.objectiveId} size="sm" />
          {obj.shortName}
        </span>
        <h3 className="quiz-question">{question.prompt}</h3>

        {!feedback ? (
          <>
            <div className="quiz-input-row">
              <input
                type="text"
                className="quiz-input"
                placeholder="m:ss"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                autoFocus
              />
              <button type="button" className="btn btn--primary" onClick={submit}>
                Submit
              </button>
            </div>
            {question.hint && (
              <button
                type="button"
                className="hint-btn"
                onClick={() => setShowHint(!showHint)}
              >
                {showHint ? 'Hide hint' : 'Show hint'}
              </button>
            )}
            {showHint && question.hint && <p className="quiz-hint">{question.hint}</p>}
          </>
        ) : (
          <div className={`quiz-feedback quiz-feedback--${feedback}`}>
            {feedback === 'correct' ? (
              <p>✓ Correct! {formatGameTime(question.correctAnswer)}</p>
            ) : (
              <>
                <p>✗ Wrong — correct answer: <strong>{formatGameTime(question.correctAnswer)}</strong></p>
                <p className="quiz-your-answer">You answered: {answer || '—'}</p>
              </>
            )}
            <button type="button" className="btn btn--primary" onClick={next}>
              {current + 1 >= questions.length ? 'See Results' : 'Next Question'}
            </button>
          </div>
        )}
      </div>

      <div className="quiz-ref panel-glass">
        <h4>Spawn Timers Cheat Sheet</h4>
        <table className="ref-table">
          <thead>
            <tr>
              <th>Objective</th>
              <th>First Spawn</th>
              <th>Respawn</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(OBJECTIVES) as (keyof typeof OBJECTIVES)[]).map((id) => (
              <tr key={id}>
                <td className="ref-objective">
                  <ObjectiveIcon id={id} size="sm" />
                  {OBJECTIVES[id].shortName}
                </td>
                <td>{formatGameTime(OBJECTIVES[id].firstSpawn)}</td>
                <td>{OBJECTIVES[id].respawn > 0 ? formatGameTime(OBJECTIVES[id].respawn) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
