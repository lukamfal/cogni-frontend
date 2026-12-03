'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { api, PlansInfo } from '@/lib/api'
import { GAME_LIST, GameId, GAMES, toast } from '@/lib/games'

const FREE_GAMES = GAME_LIST.filter(g => !g.premium)
const PREMIUM_GAMES = GAME_LIST.filter(g => g.premium)

export default function PlanosPage() {
  // useSearchParams needs a Suspense boundary in a statically built page.
  return <Suspense fallback={<div className="muted-center">Carregando...</div>}><Planos /></Suspense>
}

function Planos() {
  const { user, updateUser } = useAuth()
  const params = useSearchParams()
  const [info, setInfo] = useState<PlansInfo | null>(null)
  const [busy, setBusy] = useState(false)
  const wanted = GAMES[params.get('jogo') as GameId]
  const premium = user?.plan === 'premium'

  useEffect(() => { api.plans.get().then(setInfo).catch(() => {}) }, [])

  const change = async (to: 'premium' | 'free') => {
    setBusy(true)
    try {
      const u = to === 'premium' ? await api.plans.activateTest() : await api.plans.cancelTest()
      updateUser(u)
      toast(to === 'premium' ? 'Premium de teste ativado! Os jogos especiais estão liberados.' : 'Você voltou para o plano Grátis.')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Não foi possível mudar o plano.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack">
      <div className="fade-up">
        <h1 className="page-title">⭐ Planos</h1>
        <p className="page-sub">O CogniMente é grátis. O Premium libera os jogos especiais.</p>
      </div>

      {wanted?.premium && !premium && (
        <div className="plan-ask card pop" role="status">
          <span className="plan-ask-icon" aria-hidden="true">{wanted.icon}</span>
          <div><strong>{wanted.name}</strong> faz parte do plano Premium.</div>
        </div>
      )}

      <div className="plans">
        <section className={`plan card fade-up ${!premium ? 'current' : ''}`} aria-labelledby="plan-free">
          {!premium && <span className="plan-badge">Seu plano</span>}
          <h2 id="plan-free" className="plan-name">Grátis</h2>
          <div className="plan-price">R$ 0</div>
          <ul className="plan-list">
            <li>{FREE_GAMES.length} jogos: {FREE_GAMES.map(g => g.name).join(', ')}</li>
            <li>Registro de saúde, remédios e check-in</li>
            <li>Família acompanhando o progresso</li>
            <li>Pausa para descanso e tutorial</li>
          </ul>
        </section>

        <section className={`plan premium card fade-up ${premium ? 'current' : ''}`} style={{ animationDelay: '.06s' }} aria-labelledby="plan-premium">
          {premium && <span className="plan-badge">Seu plano</span>}
          <h2 id="plan-premium" className="plan-name">⭐ Premium</h2>
          <div className="plan-price">Preço a definir</div>
          <ul className="plan-list">
            <li>Tudo do plano Grátis</li>
            {PREMIUM_GAMES.map(g => <li key={g.id}>{g.icon} {g.name}: {g.short.toLowerCase()}</li>)}
            <li>Os próximos jogos especiais, assim que saírem</li>
          </ul>

          {user?.role === 'caregiver' ? (
            <p className="note">O plano é para quem joga.</p>
          ) : info?.test_mode ? (
            premium
              ? <button className="btn-outline" disabled={busy} onClick={() => change('free')}>Voltar para o Grátis (teste)</button>
              : <button className="btn-primary" disabled={busy} onClick={() => change('premium')}>{busy ? 'Ativando...' : 'Ativar Premium de teste'}</button>
          ) : (
            <button className="btn-primary" disabled>Em breve</button>
          )}
          {info?.test_mode && <p className="note">Modo de teste: nada é cobrado. O pagamento ainda não foi feito.</p>}
        </section>
      </div>

      {premium && (
        <Link href={wanted?.premium ? wanted.href : '/jogos'} className="btn-primary" style={{ maxWidth: 320 }}>
          {wanted?.premium ? `Jogar ${wanted.name}` : 'Ver os jogos'}
        </Link>
      )}
    </div>
  )
}
