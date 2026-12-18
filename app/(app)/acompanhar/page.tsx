'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { api, ElderOverview, FollowingLink } from '@/lib/api'
import { toast } from '@/lib/games'
import ElderDetail from '@/components/care/ElderDetail'

export default function AcompanharPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [links, setLinks] = useState<FollowingLink[] | null>(null)
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)

  const load = () => api.care.following().then(setLinks).catch(() => setLinks([]))

  useEffect(() => {
    if (loading || !user) return
    if (user.role !== 'caregiver') { router.replace('/dashboard'); return }
    load()
  }, [loading, user, router])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) { toast('Digite o e-mail da pessoa, como maria@email.com.'); return }
    setSending(true)
    try {
      const r = await api.care.request(email.trim())
      toast(r.detail)
      setEmail('')
      load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível enviar o pedido.')
    } finally {
      setSending(false)
    }
  }

  const remove = async (link: FollowingLink) => {
    await api.care.remove(link.id).catch(() => {})
    load()
  }

  const accepted = (links ?? []).filter(l => l.status === 'accepted' && l.elder_id)
  const pending = (links ?? []).filter(l => l.status === 'pending')

  return (
    <div className="stack">
      <div className="fade-up">
        <h1 className="page-title">👀 Acompanhar</h1>
        <p className="page-sub">Acompanhe tudo da pessoa: jogos, desempenho, saúde, remédios e observações de cada dia.</p>
      </div>

      <form className="care-form card fade-up" onSubmit={send} noValidate>
        <div>
          <div className="set-label">Acompanhar alguém</div>
          <div className="set-sub">Digite o e-mail que a pessoa usa no CogniMente. Ela recebe um aviso e precisa permitir.</div>
        </div>
        <div className="care-form-row">
          <input className="input-field" type="email" placeholder="email.da.pessoa@email.com" value={email} onChange={e => setEmail(e.target.value)} aria-label="E-mail da pessoa" />
          <button className="btn-add" type="submit" disabled={sending}>{sending ? 'Enviando...' : 'Pedir'}</button>
        </div>
      </form>

      {links === null ? <div className="muted-center">Carregando...</div> : (
        <>
          {accepted.map(l => <ElderCard key={l.id} link={l} onRemove={() => remove(l)} />)}

          {pending.length > 0 && (
            <section className="stack" style={{ gap: 10 }}>
              <div className="section-label">Esperando permissão</div>
              {pending.map(l => (
                <div key={l.id} className="row-card" style={{ cursor: 'default' }}>
                  <span className="rc-icon">⏳</span>
                  <div><div className="rc-title">{l.elder_email}</div><div className="rc-desc">O pedido aparece quando a pessoa entrar no CogniMente.</div></div>
                  <button className="btn-small" style={{ marginLeft: 'auto' }} onClick={() => remove(l)}>Cancelar</button>
                </div>
              ))}
            </section>
          )}

          {links.length === 0 && (
            <div className="empty card">
              <div className="empty-icon">👵</div>
              <div className="empty-title">Você ainda não acompanha ninguém</div>
              <div className="page-sub">Peça acima, com o e-mail da pessoa.</div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function ElderCard({ link, onRemove }: { link: FollowingLink; onRemove: () => void }) {
  const [data, setData] = useState<ElderOverview | null>(null)
  const [error, setError] = useState(false)
  const [confirm, setConfirm] = useState(false)

  useEffect(() => {
    if (link.elder_id) api.care.overview(link.elder_id).then(setData).catch(() => setError(true))
  }, [link.elder_id])

  const name = link.elder_name ?? link.elder_email
  const first = name.split(' ')[0]
  if (error) return <div className="card empty"><div className="empty-title">Não foi possível carregar {first}.</div></div>
  if (!data) return <div className="card muted-center">Carregando {first}...</div>

  return (
    <section className="elder card fade-up">
      <div className="elder-head">
        <div className="avatar" style={{ width: 46, height: 46, fontSize: '1.1rem' }}>{first.charAt(0).toUpperCase()}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 className="elder-name">{data.elder_name}</h2>
          <div className="set-sub">{data.recent_sessions[0]?.finished_at ? `Último jogo: ${new Date(data.recent_sessions[0].finished_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}` : 'Ainda não jogou'}</div>
        </div>
      </div>

      <ElderDetail data={data} />

      {confirm ? (
        <div className="confirm-row" style={{ maxWidth: 360 }}>
          <button className="cr-yes" onClick={onRemove}>Parar de acompanhar</button>
          <button className="cr-no" onClick={() => setConfirm(false)}>Continuar</button>
        </div>
      ) : (
        <button className="tut-skip" style={{ alignSelf: 'flex-start' }} onClick={() => setConfirm(true)}>Parar de acompanhar {first}</button>
      )}
    </section>
  )
}
