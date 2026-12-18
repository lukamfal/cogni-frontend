'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, ButterflyConfig, ButterflyEvent } from '@/lib/api'
import { GAMES, canPlay, toast } from '@/lib/games'
import { useAuth } from '@/hooks/useAuth'
import PremiumGate from '@/components/games/PremiumGate'
import DifficultyPicker from '@/components/games/DifficultyPicker'
import GameResult from '@/components/games/GameResult'

type Phase = 'pick' | 'playing' | 'result'
type Flash = 'hit' | 'sting' | 'flew' | 'let'

const game = GAMES.butterfly
const FLOWERS = ['🌼', '🌷', '🌸', '🌻', '🌺', '🪻']
const secs = (ms: number) => `${(ms / 1000).toFixed(2).replace('.', ',')}s`

export default function BorboletaPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [phase, setPhase] = useState<Phase>('pick')
  const [difficulty, setDifficulty] = useState('')
  const [cfg, setCfg] = useState<ButterflyConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [count, setCount] = useState(3)
  const [active, setActive] = useState<(ButterflyEvent & { i: number }) | null>(null)
  const [flash, setFlash] = useState<{ flower: number; kind: Flash; n: number } | null>(null)
  const [done, setDone] = useState(0)
  const [hits, setHits] = useState(0)
  const [stings, setStings] = useState(0)
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<{ score: number; correct: number; total: number } | null>(null)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const activeRef = useRef<(ButterflyEvent & { i: number }) | null>(null)
  const shownAt = useRef(0)
  const taps = useRef<(number | null)[]>([])
  const counts = useRef({ hits: 0, stings: 0, correct: 0 })
  const startTime = useRef(0)

  const later = (fn: () => void, ms: number) => { const t = setTimeout(fn, ms); timers.current.push(t); return t }
  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const setActiveBoth = (a: (ButterflyEvent & { i: number }) | null) => { activeRef.current = a; setActive(a) }
  const showFlash = (flower: number, kind: Flash) => setFlash(f => ({ flower, kind, n: (f?.n ?? 0) + 1 }))

  useEffect(() => clearAll, [])

  async function finishGame(config: ButterflyConfig) {
    setMessage('Fim! Contando os pontos...')
    try {
      const res = await api.games.butterfly.finish(config.session_id, {
        score: 0, correct_answers: counts.current.correct, total_questions: config.events.length,
        duration_seconds: Math.round((Date.now() - startTime.current) / 1000),
        metadata: { taps: taps.current },
      })
      setResult({ score: res.score, correct: res.correct_answers, total: res.total_questions })
    } catch {
      setResult({ score: 0, correct: counts.current.correct, total: config.events.length })
      toast('Não foi possível salvar o jogo.')
    }
    setPhase('result')
  }

  function schedule(config: ButterflyConfig, i: number) {
    if (i >= config.events.length) { later(() => finishGame(config), 600); return }
    later(() => show(config, i), config.events[i].delay_ms)
  }

  function show(config: ButterflyConfig, i: number) {
    setActiveBoth({ ...config.events[i], i })
    // eslint-disable-next-line react-hooks/purity
    shownAt.current = performance.now()
    hideTimer.current = later(() => expire(config, i), config.show_ms)
  }

  function settle(config: ButterflyConfig, i: number) {
    setActiveBoth(null)
    setDone(i + 1)
    schedule(config, i + 1)
  }

  function expire(config: ButterflyConfig, i: number) {
    const ev = activeRef.current
    if (!ev || ev.i !== i) return
    taps.current[i] = null
    if (ev.kind === 'abelha') {
      counts.current.correct++
      showFlash(ev.flower, 'let')
      setMessage('Isso! Você deixou a abelha passar. 👍')
    } else {
      showFlash(ev.flower, 'flew')
      setMessage('A borboleta voou. Na próxima, toque mais rápido!')
    }
    settle(config, i)
  }

  const tapFlower = (flower: number) => {
    const ev = activeRef.current
    if (!cfg || phase !== 'playing' || !ev || ev.flower !== flower) return
    clearTimeout(hideTimer.current)
    const rt = performance.now() - shownAt.current
    taps.current[ev.i] = Math.round(rt)
    if (ev.kind === 'borboleta') {
      counts.current.hits++
      counts.current.correct++
      setHits(counts.current.hits)
      showFlash(flower, 'hit')
      setMessage(`✨ Pegou! Em ${secs(rt)}.`)
    } else {
      counts.current.stings++
      setStings(counts.current.stings)
      showFlash(flower, 'sting')
      setMessage('Ai! Era uma abelha. Deixe as abelhas passarem.')
    }
    settle(cfg, ev.i)
  }

  // Space or Enter tap the flower that has a bug on it.
  useEffect(() => {
    if (phase !== 'playing') return
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && activeRef.current) {
        e.preventDefault()
        tapFlower(activeRef.current.flower)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const start = async (diff: string) => {
    setLoading(true)
    try {
      const c = await api.games.butterfly.start(diff)
      setDifficulty(diff)
      setCfg(c)
      taps.current = Array(c.events.length).fill(null)
      counts.current = { hits: 0, stings: 0, correct: 0 }
      setHits(0); setStings(0); setDone(0); setFlash(null); setActiveBoth(null)
      startTime.current = Date.now()
      setPhase('playing')
      setCount(3)
      setMessage('Prepare-se...')
      later(() => setCount(2), 1000)
      later(() => setCount(1), 2000)
      later(() => { setCount(0); setMessage('Toque nas borboletas! 🦋'); schedule(c, 0) }, 3000)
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
      desc="Toque nas borboletas e deixe as abelhas passarem."
      loading={loading} onSelect={start} onBack={() => router.push('/jogos')}
      levels={[
        { key: 'easy', label: 'Fácil', detail: '16 bichinhos · 6 flores · mais tempo' },
        { key: 'medium', label: 'Médio', detail: '20 bichinhos · 9 flores' },
        { key: 'hard', label: 'Difícil', detail: '24 bichinhos · 12 flores · bem rápido' },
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

  const cols = cfg.flowers >= 12 ? 4 : 3
  const total = cfg.events.length

  return (
    <div className="play fade-up">
      <div className="topbar">
        <div>
          <div className="tb-title">🦋 Pegue a Borboleta</div>
          <div className="tb-sub">{done} de {total} · 🦋 pegas: {hits} · 🐝 picadas: {stings}</div>
        </div>
        {count > 0 && <div className="timer" aria-live="polite">{count}</div>}
      </div>
      <div className="progress"><div className="progress-fill" style={{ width: `${(done / total) * 100}%`, background: game.color }} /></div>

      <div className="jardim" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cfg.flowers }, (_, f) => {
          const here = active?.flower === f ? active : null
          const fl = flash?.flower === f ? flash : null
          return (
            <button
              key={f}
              className={`flor ${here ? 'ativa' : ''} ${fl && !here ? `flash-${fl.kind}` : ''}`}
              onPointerDown={e => { e.preventDefault(); tapFlower(f) }}
              aria-label={here ? (here.kind === 'borboleta' ? 'Borboleta! Toque' : 'Abelha: não toque') : 'Flor vazia'}
            >
              <span className="flor-planta" aria-hidden="true">{FLOWERS[f % FLOWERS.length]}</span>
              {here && <span key={here.i} className={`bicho ${here.kind}`} aria-hidden="true">{here.kind === 'borboleta' ? '🦋' : '🐝'}</span>}
              {fl && !here && <span key={`f${fl.n}`} className="flor-sinal" aria-hidden="true">{fl.kind === 'hit' ? '✨' : fl.kind === 'sting' ? '❌' : fl.kind === 'let' ? '👍' : '💨'}</span>}
            </button>
          )
        })}
      </div>

      <div className={`race-msg ${flash?.kind === 'hit' || flash?.kind === 'let' ? 'go' : flash?.kind === 'sting' ? 'bad' : ''}`} role="status">
        {count > 0 ? `Prepare-se... ${count}` : message}
      </div>

      <div className="borboleta-legenda card">
        <span><strong>🦋 Borboleta:</strong> toque rápido</span>
        <span><strong>🐝 Abelha:</strong> não toque</span>
      </div>
    </div>
  )
}
