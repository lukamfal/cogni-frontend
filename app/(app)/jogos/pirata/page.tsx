'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, PirateConfig } from '@/lib/api'
import { GAMES, canPlay, toast } from '@/lib/games'
import { useAuth } from '@/hooks/useAuth'
import PremiumGate from '@/components/games/PremiumGate'
import DifficultyPicker from '@/components/games/DifficultyPicker'
import GameResult from '@/components/games/GameResult'
import { Person, SceneBackground, describeFigure, isPirate } from '@/components/games/PirateArt'

type Phase = 'pick' | 'playing' | 'result'
type Status = 'looking' | 'found' | 'timeout'

const game = GAMES.pirate
const FOUND_PAUSE_MS = 1800
const TIMEOUT_PAUSE_MS = 3000
const THEME_NAMES = { praia: 'Na praia', porto: 'No porto', feira: 'Na feira', navio: 'No navio', ilha: 'Na ilha' }
// The pirate used in the "who to look for" card.
const SAMPLE = { hat: 'pirata', patch: true, beard: true, shirt: 0, skin: 1, flip: false } as const

export default function PirataPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [phase, setPhase] = useState<Phase>('pick')
  const [difficulty, setDifficulty] = useState('')
  const [cfg, setCfg] = useState<PirateConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [scene, setScene] = useState(0)
  const [status, setStatus] = useState<Status>('looking')
  const [msLeft, setMsLeft] = useState(0)
  const [found, setFound] = useState(0)
  const [wrong, setWrong] = useState<{ idx: number; n: number } | null>(null)
  const [hint, setHint] = useState(false)
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState<'' | 'go' | 'bad'>('')
  const [result, setResult] = useState<{ score: number; correct: number; total: number } | null>(null)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const tick = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const statusRef = useRef<Status>('looking')
  const picks = useRef<(number | null)[]>([])
  const wrongTaps = useRef(0)
  const foundRef = useRef(0)
  const startTime = useRef(0)

  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
  const stopClock = () => clearInterval(tick.current)
  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current = []; clearInterval(tick.current) }
  const setStatusBoth = (s: Status) => { statusRef.current = s; setStatus(s) }

  useEffect(() => clearAll, [])

  async function finishGame(config: PirateConfig) {
    try {
      const res = await api.games.pirate.finish(config.session_id, {
        score: 0, correct_answers: foundRef.current, total_questions: config.rounds,
        // eslint-disable-next-line react-hooks/purity
        duration_seconds: Math.round((Date.now() - startTime.current) / 1000),
        metadata: { picks: picks.current, wrong_taps: wrongTaps.current },
      })
      setResult({ score: res.score, correct: res.correct_answers, total: res.total_questions })
    } catch {
      setResult({ score: 0, correct: foundRef.current, total: config.rounds })
      toast('Não foi possível salvar o jogo.')
    }
    setPhase('result')
  }

  function nextScene(config: PirateConfig, n: number) {
    if (n + 1 < config.rounds) startScene(config, n + 1)
    else finishGame(config)
  }

  function startScene(config: PirateConfig, n: number) {
    clearAll()
    setScene(n)
    setStatusBoth('looking')
    setWrong(null)
    setHint(false)
    setMessage('Procure o pirata e toque nele.')
    setTone('')
    // eslint-disable-next-line react-hooks/purity
    const endsAt = Date.now() + config.time_limit_seconds * 1000
    setMsLeft(config.time_limit_seconds * 1000)
    tick.current = setInterval(() => {
      const left = Math.max(0, endsAt - Date.now())
      setMsLeft(left)
      if (left === 0 && statusRef.current === 'looking') {
        stopClock()
        picks.current[n] = null
        setStatusBoth('timeout')
        setMessage('O tempo acabou. O pirata estava aqui, no círculo!')
        setTone('bad')
        later(() => nextScene(config, n), TIMEOUT_PAUSE_MS)
      }
    }, 200)
  }

  const tapFigure = (idx: number) => {
    if (!cfg || statusRef.current !== 'looking') return
    const fig = cfg.scenes[scene].figures[idx]
    if (isPirate(fig)) {
      stopClock()
      picks.current[scene] = idx
      foundRef.current++
      setFound(foundRef.current)
      setStatusBoth('found')
      setMessage('🎉 Achou o pirata! Muito bem!')
      setTone('go')
      setWrong(null)
      later(() => nextScene(cfg, scene), FOUND_PAUSE_MS)
    } else {
      wrongTaps.current++
      setTone('bad')
      setWrong(w => ({ idx, n: (w?.n ?? 0) + 1 }))
      setMessage(
        fig.hat === 'pirata' ? 'Quase! Tem o chapéu, mas falta o tapa-olho.'
          : fig.patch ? 'Quase! Tem o tapa-olho, mas o chapéu não é de pirata.'
            : 'Esse não é o pirata. Procure o chapéu preto e o tapa-olho.',
      )
    }
  }

  const start = async (diff: string) => {
    setLoading(true)
    try {
      const c = await api.games.pirate.start(diff)
      setDifficulty(diff)
      setCfg(c)
      picks.current = Array(c.rounds).fill(null)
      wrongTaps.current = 0
      foundRef.current = 0
      setFound(0)
      // eslint-disable-next-line react-hooks/purity
      startTime.current = Date.now()
      setPhase('playing')
      startScene(c, 0)
    } catch {
      toast('Erro ao iniciar o jogo. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (user && !canPlay(game, user.plan)) return <PremiumGate game={game} />

  if (phase === 'pick') return (
    <DifficultyPicker
      game={game}
      desc="Encontre o pirata escondido no meio das pessoas."
      loading={loading} onSelect={start} onBack={() => router.push('/jogos')}
      levels={[
        { key: 'easy', label: 'Fácil', detail: '3 cenas · 8 pessoas · 1 minuto cada' },
        { key: 'medium', label: 'Médio', detail: '4 cenas · 14 pessoas · algumas parecidas' },
        { key: 'hard', label: 'Difícil', detail: '5 cenas · 20 pessoas · mais parecidas' },
      ]}
    />
  )

  if (phase === 'result' && result) return (
    <GameResult
      game={game} difficulty={difficulty}
      score={result.score} correct={result.correct} total={result.total}
      onPlayAgain={() => setPhase('pick')}
      onHome={() => router.push('/dashboard')}
    />
  )

  if (!cfg) return null

  const current = cfg.scenes[scene]
  const pirateIdx = current.figures.findIndex(isPirate)
  const pirateLeft = current.figures[pirateIdx]?.x < 50
  const secsLeft = Math.ceil(msLeft / 1000)
  const canHint = status === 'looking' && !hint

  return (
    <div className="play pirate-play fade-up">
      <div className="topbar">
        <div>
          <div className="tb-title">🏴‍☠️ Ache o Pirata</div>
          <div className="tb-sub">Cena {scene + 1} de {cfg.rounds} · {THEME_NAMES[current.theme]} · Achados: {found}</div>
        </div>
        <div className={`timer ${status === 'looking' && secsLeft <= 10 ? 'urgent' : ''}`} aria-label={`Tempo restante: ${secsLeft} segundos`}>
          ⏱️ {secsLeft}s
        </div>
      </div>
      <div className="progress"><div className="progress-fill" style={{ width: `${(msLeft / (cfg.time_limit_seconds * 1000)) * 100}%`, background: game.color }} /></div>

      <div className="pirate-wanted card">
        <div className="pirate-wanted-pic"><Person f={SAMPLE} /></div>
        <div>
          <div className="pirate-wanted-title">Procure quem tem:</div>
          <div className="pirate-wanted-list">☠️ chapéu preto de pirata, com caveira <strong>e</strong> 👁️ tapa-olho</div>
        </div>
      </div>

      <div className="pirate-scene" aria-label={`${THEME_NAMES[current.theme]}: ${current.figures.length} pessoas`}>
        <SceneBackground theme={current.theme} />
       {hint && <div className={`pirate-hint ${pirateLeft ? 'right' : 'left'}`} aria-hidden="true" />}
        {current.figures.map((f, i) => {
          const isWrong = wrong?.idx === i
          const reveal = i === pirateIdx && status !== 'looking'
          return (
            <button
              key={`${scene}-${i}-${isWrong ? wrong.n : 0}`}
              className={`pirate-fig ${isWrong ? 'wrong shake' : ''} ${reveal ? (status === 'found' ? 'found pop' : 'reveal') : ''}`}
              style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${current.size}%` }}
              onClick={() => tapFigure(i)}
              disabled={status !== 'looking'}
              aria-label={describeFigure(f)}
            >
              <Person f={f} />
            </button>
          )
        })}
      </div>

      <div className={`race-msg ${tone}`} role="status">{message}</div>

      <button className="btn-outline" onClick={() => { setHint(true); setTone(''); setMessage(`Dica: o pirata está do lado ${pirateLeft ? 'esquerdo' : 'direito'}.`) }} disabled={!canHint}>
        💡 {hint ? 'Dica usada nesta cena' : 'Dica: de que lado ele está?'}
      </button>
    </div>
  )
}
