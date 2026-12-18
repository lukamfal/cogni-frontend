'use client'

import { useState } from 'react'
import type { ElderOverview, GameSession, HealthLog } from '@/lib/api'
import { DIFF_LABELS, gameMeta, isSameDay } from '@/lib/games'
import { MOODS, moodEmoji, moodIndex, weekDays } from '@/lib/health'
import ReportPreview from '@/components/ReportPreview'

type Tab = 'resumo' | 'jogos' | 'saude' | 'perfil'
const TABS: [Tab, string][] = [['resumo', '📋 Resumo'], ['jogos', '🎮 Jogos'], ['saude', '💚 Saúde'], ['perfil', '👤 Perfil']]

const pct = (v: number) => `${Math.round(v * 100)}%`
const fmtDate = (iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', opts) : '—'
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
const fmtDuration = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, '0')}s` : `${s}s`)
/** log_date is a plain YYYY-MM-DD: read it as a local day, not UTC midnight. */
const logDay = (d: string) => new Date(`${d}T12:00:00`)
const moodLabel = (m: HealthLog['mood']) => (m ? MOODS[moodIndex(m)][1] : '—')

/** Everything a caregiver (a relative or a doctor) can see about one person. */
export default function ElderDetail({ data }: { data: ElderOverview }) {
  const [tab, setTab] = useState<Tab>('resumo')
  return (
    <>
      <div className="care-tabs" role="tablist" aria-label={`Informações de ${data.elder_name}`}>
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={`care-tab ${tab === id ? 'sel' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="stack" style={{ gap: '1rem' }}>
        {tab === 'resumo' && <Resumo data={data} />}
        {tab === 'jogos' && <Jogos sessions={data.recent_sessions} />}
        {tab === 'saude' && <Saude data={data} />}
        {tab === 'perfil' && <Perfil data={data} />}
      </div>
    </>
  )
}

function Resumo({ data }: { data: ElderOverview }) {
  const first = data.elder_name.split(' ')[0]
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const sessions = data.recent_sessions.filter(s => s.finished_at && isSameDay(new Date(s.finished_at), d))
    return { pts: sessions.reduce((a, s) => a + s.score, 0), played: sessions.length > 0, sessions }
  })
  const week = days.flatMap(d => d.sessions)
  const correct = week.reduce((a, s) => a + s.correct_answers, 0)
  const total = week.reduce((a, s) => a + s.total_questions, 0)
  const daysPlayed = days.filter(d => d.played).length
  const hs = data.health_summary
  const alerts = buildAlerts(data)

  return (
    <>
      <div className="stats-3">
        <div className="stat card"><div className="stat-icon">🔥</div><div className="stat-val">{data.summary.streak_days}</div><div className="stat-label">dias seguidos</div></div>
        <div className="stat card accent"><div className="stat-icon">⭐</div><div className="stat-val">{data.summary.total_points.toLocaleString('pt-BR')}</div><div className="stat-label">pontos</div></div>
        <div className="stat card"><div className="stat-icon">🎮</div><div className="stat-val">{data.summary.total_sessions}</div><div className="stat-label">jogos</div></div>
      </div>

      {alerts.length > 0 && (
        <div className="care-alerts">
          <div className="section-label">Pontos de atenção</div>
          {alerts.map(a => <div key={a} className="care-alert">⚠️ {a}</div>)}
        </div>
      )}

      <ReportPreview
        title={`A semana de ${first}`}
        meta="Últimos 7 dias"
        greeting={daysPlayed ? `${first} jogou em ${daysPlayed} ${daysPlayed > 1 ? 'dias' : 'dia'} esta semana 🌿` : `${first} não jogou nos últimos 7 dias`}
        daysPlayed={`${daysPlayed}/7`}
        accuracy={total ? `${Math.round((correct / total) * 100)}%` : '—'}
        mood={moodEmoji(hs.most_common_mood)}
        bars={days.map(d => d.pts)}
        note={<>💧 Média de {hs.avg_water_cups.toFixed(1)} copos de água e {hs.avg_sleep_hours.toFixed(1)}h de sono, em {hs.logs_this_week} {hs.logs_this_week === 1 ? 'registro' : 'registros'} de saúde.</>}
      />

      <div className="section-label">Saúde na semana</div>
      <div className="week">
        {weekDays(data.health_week).map(({ date, log }, i) => (
          <div key={i} className={`day ${i === 6 ? 'is-today' : ''}`}>
            <div className="day-name">{date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</div>
            <div className="day-mood">{log ? moodEmoji(log.mood) : '·'}</div>
            <div className="day-water">{log ? `💧${log.water_cups}` : ''}</div>
          </div>
        ))}
      </div>
    </>
  )
}

/** Short, plain warnings for whoever follows the person. Not a diagnosis. */
function buildAlerts(data: ElderOverview): string[] {
  const out: string[] = []
  const last = data.recent_sessions[0]?.finished_at
  const daysSince = last ? Math.floor((Date.now() - new Date(last).getTime()) / 86_400_000) : null
  if (daysSince === null) out.push('Ainda não jogou nenhuma vez.')
  else if (daysSince >= 3) out.push(`Não joga há ${daysSince} dias.`)

  const week = data.health_week
  const hs = data.health_summary
  if (week.length === 0) out.push('Nenhum registro de saúde nos últimos 7 dias.')
  else {
    const sad = week.filter(l => l.mood === 'bad' || l.mood === 'awful').length
    if (sad >= 2) out.push(`Humor baixo em ${sad} dias da semana.`)
    if (hs.avg_sleep_hours > 0 && hs.avg_sleep_hours < 6) out.push(`Dormiu em média ${hs.avg_sleep_hours.toFixed(1)}h por noite.`)
    if (hs.avg_water_cups < 4) out.push(`Bebeu em média ${hs.avg_water_cups.toFixed(1)} copos de água por dia.`)
    const missed = week.filter(l => !l.medication_taken).length
    if (missed > 0) out.push(`Não marcou o remédio como tomado em ${missed} ${missed === 1 ? 'dia' : 'dias'}.`)
  }

  // Accuracy this week vs. the week before.
  const now = Date.now()
  const acc = (from: number, to: number) => {
    const s = data.recent_sessions.filter(x => x.finished_at && now - new Date(x.finished_at).getTime() >= from * 86_400_000 && now - new Date(x.finished_at).getTime() < to * 86_400_000)
    const t = s.reduce((a, x) => a + x.total_questions, 0)
    return t ? s.reduce((a, x) => a + x.correct_answers, 0) / t : null
  }
  const thisWeek = acc(0, 7), lastWeek = acc(7, 14)
  if (thisWeek !== null && lastWeek !== null && lastWeek - thisWeek >= 0.15) {
    out.push(`A precisão nos jogos caiu de ${pct(lastWeek)} para ${pct(thisWeek)} em relação à semana passada.`)
  }
  return out
}

function Jogos({ sessions }: { sessions: GameSession[] }) {
  const [shown, setShown] = useState(15)
  if (sessions.length === 0) return <div className="muted-center">Ainda não jogou nenhum jogo.</div>

  const byGame = new Map<string, GameSession[]>()
  for (const s of sessions) byGame.set(s.game_type, [...(byGame.get(s.game_type) ?? []), s])
  const rows = [...byGame.entries()].map(([id, list]) => {
    const t = list.reduce((a, s) => a + s.total_questions, 0)
    return {
      g: gameMeta(id), count: list.length,
      acc: t ? list.reduce((a, s) => a + s.correct_answers, 0) / t : 0,
      best: Math.max(...list.map(s => s.score)),
      avgTime: Math.round(list.reduce((a, s) => a + s.duration_seconds, 0) / list.length),
      level: DIFF_LABELS[list[0].difficulty] ?? list[0].difficulty,
      last: list[0].finished_at,
    }
  }).sort((a, b) => b.count - a.count)

  return (
    <>
      <div className="section-label">Por jogo ({sessions.length} partidas)</div>
      <div className="care-table-wrap">
        <table className="care-table">
          <thead><tr><th>Jogo</th><th>Partidas</th><th>Precisão</th><th>Melhor</th><th>Tempo médio</th><th>Nível atual</th><th>Última vez</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.g.id}>
                <td><span aria-hidden>{r.g.icon}</span> {r.g.name}</td>
                <td>{r.count}</td>
                <td><AccBar v={r.acc} /></td>
                <td>{r.best} pts</td>
                <td>{fmtDuration(r.avgTime)}</td>
                <td>{r.level}</td>
                <td>{fmtDate(r.last, { day: '2-digit', month: 'short' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-label">Todas as partidas</div>
      <div className="care-table-wrap">
        <table className="care-table">
          <thead><tr><th>Quando</th><th>Jogo</th><th>Nível</th><th>Acertos</th><th>Precisão</th><th>Duração</th><th>Pontos</th></tr></thead>
          <tbody>
            {sessions.slice(0, shown).map(s => {
              const g = gameMeta(s.game_type)
              return (
                <tr key={s.id}>
                  <td>{s.finished_at ? `${fmtDate(s.finished_at, { day: '2-digit', month: 'short' })} ${fmtTime(s.finished_at)}` : '—'}</td>
                  <td><span aria-hidden>{g.icon}</span> {g.name}</td>
                  <td>{DIFF_LABELS[s.difficulty] ?? s.difficulty}</td>
                  <td>{s.correct_answers}/{s.total_questions}</td>
                  <td>{pct(s.accuracy)}</td>
                  <td>{fmtDuration(s.duration_seconds)}</td>
                  <td><strong>{s.score}</strong></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {shown < sessions.length && (
        <button className="btn-small" style={{ alignSelf: 'center' }} onClick={() => setShown(n => n + 30)}>
          Mostrar mais ({sessions.length - shown} restantes)
        </button>
      )}
    </>
  )
}

function AccBar({ v }: { v: number }) {
  return (
    <span className="acc-bar" title={pct(v)}>
      <span className="acc-bar-fill" style={{ width: pct(v) }} />
      <span className="acc-bar-val">{pct(v)}</span>
    </span>
  )
}

function Saude({ data }: { data: ElderOverview }) {
  const hs = data.health_summary
  const logs = data.health_history
  return (
    <>
      <div className="section-label">Médias dos últimos 7 dias</div>
      <div className="care-kpis">
        <Kpi icon="💧" v={hs.avg_water_cups.toFixed(1)} l="copos de água/dia" />
        <Kpi icon="😴" v={`${hs.avg_sleep_hours.toFixed(1)}h`} l="de sono/noite" />
        <Kpi icon="👟" v={Math.round(hs.avg_steps ?? 0).toLocaleString('pt-BR')} l="passos/dia" />
        <Kpi icon="🏃" v={`${Math.round(hs.avg_exercise_minutes ?? 0)} min`} l="de exercício/dia" />
        <Kpi icon="💊" v={hs.logs_this_week ? pct(hs.medication_adherence ?? 0) : '—'} l="dias com remédio tomado" />
        <Kpi icon={moodEmoji(hs.most_common_mood)} v={moodLabel(hs.most_common_mood)} l="humor mais comum" />
      </div>

      <div className="section-label">Registro diário (últimos 30 dias)</div>
      {logs.length === 0 ? <div className="muted-center">Nenhum registro de saúde nos últimos 30 dias.</div> : (
        <div className="care-table-wrap">
          <table className="care-table">
            <thead><tr><th>Dia</th><th>Humor</th><th>Água</th><th>Sono</th><th>Passos</th><th>Exercício</th><th>Remédio</th><th>Observações</th></tr></thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id}>
                  <td>{logDay(l.log_date).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}</td>
                  <td>{moodEmoji(l.mood)} {moodLabel(l.mood)}</td>
                  <td>{l.water_cups}/{l.water_goal ?? 8}</td>
                  <td>{l.sleep_hours ? `${l.sleep_hours}h` : '—'}</td>
                  <td>{l.steps ? l.steps.toLocaleString('pt-BR') : '—'}</td>
                  <td>{l.exercise_minutes ? `${l.exercise_minutes} min` : '—'}</td>
                  <td>{l.medication_taken ? '✅ Tomou' : '❌ Não marcou'}{l.medication_notes ? <div className="care-note">{l.medication_notes}</div> : null}</td>
                  <td className="care-notes-cell">{l.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function Kpi({ icon, v, l }: { icon: string; v: string; l: string }) {
  return (
    <div className="care-kpi card">
      <span className="care-kpi-icon" aria-hidden>{icon}</span>
      <span className="care-kpi-val">{v}</span>
      <span className="care-kpi-label">{l}</span>
    </div>
  )
}

function Perfil({ data }: { data: ElderOverview }) {
  const firstGame = data.recent_sessions.at(-1)?.finished_at
  const rows: [string, string][] = [
    ['Nome', data.elder_name],
    ['E-mail', data.elder_email],
    ['Plano', data.plan === 'premium' ? '⭐ Premium' : 'Grátis'],
    ['Conta criada em', fmtDate(data.member_since, { day: '2-digit', month: 'long', year: 'numeric' })],
    ['Você acompanha desde', fmtDate(data.following_since, { day: '2-digit', month: 'long', year: 'numeric' })],
    ['Primeiro jogo registrado', fmtDate(firstGame, { day: '2-digit', month: 'long', year: 'numeric' })],
    ['Total de partidas', String(data.summary.total_sessions)],
    ['Total de pontos', data.summary.total_points.toLocaleString('pt-BR')],
  ]
  return (
    <>
      <div className="care-profile card">
        {rows.map(([k, v]) => (
          <div key={k} className="care-profile-row"><span className="care-profile-k">{k}</span><span className="care-profile-v">{v}</span></div>
        ))}
      </div>
      <div className="section-label">Família cadastrada ({data.family.length})</div>
      {data.family.length === 0 ? <div className="muted-center">Nenhum familiar cadastrado para o jogo Reconhecer Família.</div> : (
        <div className="chips">
          {data.family.map((f, i) => <span key={i} className="care-fam">👤 {f.name} <em>· {f.relation}</em></span>)}
        </div>
      )}
    </>
  )
}
