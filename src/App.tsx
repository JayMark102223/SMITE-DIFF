import { useState, type CSSProperties } from 'react'
import { Menu } from './components/Menu'
import { ObjectiveTracker } from './components/ObjectiveTracker'
import { SmiteTrainer } from './components/SmiteTrainer'
import { TimerQuiz } from './components/TimerQuiz'
import { ASSETS } from './data/assets'
import type { GameMode } from './types'
import './App.css'

function App() {
  const [mode, setMode] = useState<GameMode>('menu')

  return (
    <div
      className="app-shell min-h-screen"
      style={{ '--bg-image': `url(${ASSETS.background})` } as CSSProperties}
    >
      <div className={`app app--${mode} w-full`}>
        {mode === 'menu' && <Menu onSelectMode={setMode} />}
        {mode === 'smite' && <SmiteTrainer onBack={() => setMode('menu')} />}
        {mode === 'quiz' && <TimerQuiz onBack={() => setMode('menu')} />}
        {mode === 'tracker' && <ObjectiveTracker onBack={() => setMode('menu')} />}
      </div>
    </div>
  )
}

export default App
