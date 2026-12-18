import Link from 'next/link'
import LogoIcon from '@/components/LogoIcon'
import MiniMemory from '@/components/MiniMemory'
import ReportPreview from '@/components/ReportPreview'
import { GAME_LIST } from '@/lib/games'
import { FREE_FEATURES, FREE_GAMES, PREMIUM_EXTRAS, PREMIUM_GAMES, premiumPriceLabel } from '@/lib/plans'

const FEATURES = [
  { icon: '🎯', title: 'Dificuldade adaptativa', desc: 'O app aprende com seu desempenho e ajusta o nível automaticamente.' },
  { icon: '👨‍👩‍👧', title: 'Jogos com sua família', desc: 'Cadastre fotos e nomes de familiares para um jogo único e especial.' },
  { icon: '💚', title: 'Saúde integral', desc: 'Registre água, sono, movimento e humor. Mente e corpo juntos.' },
  { icon: '📊', title: 'Resumo para a família', desc: 'Seus familiares acompanham um resumo semanal da sua evolução.' },
]

const STEPS = [
  { title: 'Crie seu perfil', desc: 'Cadastro em menos de um minuto. Adicione fotos da família para os jogos ficarem pessoais.' },
  { title: 'Jogue uma sessão curta', desc: 'Um ou dois jogos por dia. A dificuldade se ajusta ao seu ritmo.' },
  { title: 'A família fica por perto', desc: 'Toda semana, quem você ama vê um resumo do seu progresso, humor e hábitos.' },
]

export default function LandingPage() {
  return (
    <main>
      <nav className="l-nav wrap">
        <div className="l-nav-in">
          <div className="logo"><LogoIcon /><span className="logo-text">CogniMente</span></div>
          <div className="l-links">
            <a href="#planos" className="l-link">Planos</a>
            <Link href="/entrar" className="l-link">Entrar</Link>
            <Link href="/cadastro" className="l-cta">Começar grátis</Link>
          </div>
        </div>
      </nav>

      <section className="wrap">
        <div className="l-hero">
          <div className="l-hero-copy">
            <div className="badge fade-up">🌿 Treinamento cognitivo para idosos</div>
            <h1 className="l-title fade-up" style={{ animationDelay: '.08s' }}>Exercite a mente.<br /><em>Viva melhor.</em></h1>
            <p className="l-desc fade-up" style={{ animationDelay: '.14s' }}>
              Jogos simples criados especialmente para idosos. Memória, raciocínio e reconhecimento, no seu ritmo, todo dia.
            </p>
            <div className="l-enter fade-up" style={{ animationDelay: '.2s' }}>
              <Link href="/entrar?perfil=paciente" className="l-enter-opt">
                <span className="l-enter-icon">🎮</span>
                <span><span className="l-enter-name">Entrar como paciente</span><span className="l-enter-desc">Jogar e exercitar a mente</span></span>
              </Link>
              <Link href="/entrar?perfil=acompanhante" className="l-enter-opt">
                <span className="l-enter-icon">👀</span>
                <span><span className="l-enter-name">Entrar como acompanhante</span><span className="l-enter-desc">Ver o progresso de um familiar</span></span>
              </Link>
            </div>
            <p className="l-enter-new fade-up" style={{ animationDelay: '.24s' }}>
              Primeira vez aqui? <Link href="/cadastro" className="link">Criar conta grátis</Link>
            </p>
            <div className="l-stats fade-up" style={{ animationDelay: '.28s' }}>
              {[[String(GAME_LIST.length), 'jogos cognitivos'], ['3', 'níveis de dificuldade'], ['Grátis', 'para começar']].map(([v, l]) => (
                <div key={l}><div className="l-stat-val">{v}</div><div className="l-stat-label">{l}</div></div>
              ))}
            </div>
          </div>
          <MiniMemory />
        </div>
      </section>

      <section className="wrap">
        <div className="l-section">
          <div className="tag">Os jogos</div>
          <h2 className="l-h2">{GAME_LIST.length} jogos para estimular<br />cada área da mente</h2>
          <p className="l-sub">{FREE_GAMES.length} jogos grátis para todo mundo e {PREMIUM_GAMES.length} jogos especiais no plano ⭐ Premium.</p>
          <div className="grid-2">
            {GAME_LIST.map((g, i) => (
              <div key={g.id} className={`l-game card fade-up ${g.premium ? 'is-premium' : ''}`} style={{ animationDelay: `${i * 0.07}s` }}>
                {g.premium && <span className="chip premium l-game-badge">⭐ Só no Premium</span>}
                <div className="l-game-icon">{g.icon}</div>
                <div className="l-game-name">{g.name}</div>
                <div className="l-game-desc">{g.long}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap" id="planos">
        <div className="l-section">
          <div className="tag">Planos</div>
          <h2 className="l-h2">Comece grátis.<br />Vá além com o Premium.</h2>
          <div className="plans l-plans">
            <section className="plan card" aria-labelledby="l-plan-free">
              <h3 id="l-plan-free" className="plan-name">Grátis</h3>
              <div className="plan-price">R$ 0</div>
              <ul className="plan-list">{FREE_FEATURES.map(f => <li key={f}>{f}</li>)}</ul>
              <Link href="/cadastro" className="btn-outline">Criar conta grátis</Link>
            </section>
            <section className="plan premium card" aria-labelledby="l-plan-premium">
              <span className="plan-badge">Mais completo</span>
              <h3 id="l-plan-premium" className="plan-name">⭐ Premium</h3>
              <div className="plan-price">{premiumPriceLabel()}</div>
              <ul className="plan-list">
                <li>Tudo do plano Grátis</li>
                {PREMIUM_GAMES.map(g => <li key={g.id}>{g.icon} {g.name}: {g.short.toLowerCase()}</li>)}
                {PREMIUM_EXTRAS.map(f => <li key={f}>{f}</li>)}
              </ul>
              <Link href="/cadastro?perfil=paciente" className="btn-primary">Criar conta e assinar</Link>
            </section>
          </div>
        </div>
      </section>

      <section className="l-features-band wrap">
        <div className="l-section">
          <div className="tag">Como funciona</div>
          <h2 className="l-h2">Dez minutos por dia,<br />três passos simples</h2>
          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s.title} className="step card">
                <div className="step-n">{i + 1}</div>
                <div className="step-title">{s.title}</div>
                <div className="step-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap">
        <div className="l-section">
          <div className="tag">Por que CogniMente</div>
          <h2 className="l-h2">Feito com cuidado<br />para cada detalhe</h2>
          <div className="grid-4">
            {FEATURES.map(f => (
              <div key={f.title} className="l-feature card">
                <div className="l-feature-icon">{f.icon}</div>
                <div className="l-feature-title">{f.title}</div>
                <div className="l-feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="l-features-band wrap">
        <div className="l-section report-split">
          <div className="report-copy">
            <div className="tag" style={{ alignSelf: 'flex-start', margin: 0 }}>Para famílias e cuidadores</div>
            <h2 className="l-h2" style={{ margin: 0 }}>Tranquilidade,<br />toda semana</h2>
            <p>Filhos e cuidadores muitas vezes moram longe. O CogniMente mostra um resumo curto e simples, para saber como a pessoa querida está sem precisar perguntar todo dia.</p>
            <ul className="report-list">
              <li>Dias jogados na semana</li>
              <li>Precisão em cada jogo</li>
              <li>Humor, sono e água do registro diário</li>
              <li>Um aviso quando algo muda</li>
            </ul>
          </div>
          <ReportPreview
            title="A semana da Maria no CogniMente"
            meta="Exemplo de resumo semanal"
            greeting="Oi, Ana! Sua mãe teve uma ótima semana 🌿"
            daysPlayed="6/7"
            accuracy="84%"
            mood="🙂"
            bars={[40, 70, 55, 0, 80, 65, 95]}
            note={<>💡 A precisão em Matemática subiu 12% esta semana. Ela passou para o nível <strong>Médio</strong>.</>}
          />
        </div>
      </section>

      <section className="wrap">
        <div className="l-cta-box">
          <h2 className="l-cta-title">Comece hoje mesmo.</h2>
          <p className="l-cta-desc">Grátis para começar, simples e feito para você. Assine o Premium quando quiser.</p>
          <Link href="/cadastro" className="btn-white">Criar minha conta</Link>
        </div>
      </section>

      <footer className="l-footer wrap">
        Feito com ❤️ para cuidar da mente dos nossos idosos · CogniMente 2026<br />
        O CogniMente é um jogo e não substitui atendimento médico. <Link href="/aviso" className="link">Leia o aviso importante</Link>
      </footer>
    </main>
  )
}
