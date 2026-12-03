import Link from 'next/link'
import { GameMeta } from '@/lib/games'

/** Shown instead of a Premium game when the person is on the free plan. */
export default function PremiumGate({ game }: { game: GameMeta }) {
  return (
    <div className="stack fade-up" style={{ gap: '1.4rem', maxWidth: 620, margin: '0 auto' }}>
      <Link href="/jogos" className="back">← Voltar</Link>
      <div className="dp-header" style={{ background: game.bg, borderColor: game.color }}>
        <div className="dp-icon">{game.icon}</div>
        <h1 className="dp-title">{game.name}</h1>
        <p className="dp-desc">{game.long}</p>
      </div>
      <div className="plan-ask card">
        <span className="plan-ask-icon" aria-hidden="true">⭐</span>
        <div><strong>Este jogo é do plano Premium.</strong> Os outros jogos continuam grátis.</div>
      </div>
      <Link href={`/planos?jogo=${game.id}`} className="btn-primary">Conhecer o Premium</Link>
    </div>
  )
}
