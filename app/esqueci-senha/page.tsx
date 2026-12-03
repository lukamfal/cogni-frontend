'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import LogoIcon from '@/components/LogoIcon'

type Step = 'email' | 'code' | 'password' | 'done'
const RESEND_WAIT = 60

export default function EsqueciSenhaPage() {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [wait, setWait] = useState(0)
  const codeInput = useRef<HTMLInputElement>(null)

  // Countdown before the code can be sent again.
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(w => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  useEffect(() => { if (step === 'code') codeInput.current?.focus() }, [step])

  const run = async (fn: () => Promise<void>) => {
    setError('')
    setLoading(true)
    try { await fn() } catch (e) { setError(e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.') } finally { setLoading(false) }
  }

  const sendCode = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!email.includes('@')) { setError('Digite um e-mail válido, como voce@email.com.'); return }
    run(async () => {
      const r = await api.auth.forgotPassword(email.trim())
      setInfo(r.detail)
      setCode('')
      setWait(RESEND_WAIT)
      setStep('code')
    })
  }

  const checkCode = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{5}$/.test(code)) { setError('O código tem 5 números.'); return }
    run(async () => {
      const r = await api.auth.verifyResetCode(email.trim(), code)
      setToken(r.reset_token)
      setStep('password')
    })
  }

  const savePassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) { setError('A senha nova precisa ter ao menos 6 caracteres.'); return }
    if (password !== confirm) { setError('As duas senhas não são iguais. Digite de novo.'); return }
    run(async () => {
      await api.auth.resetPassword(token, password)
      setStep('done')
    })
  }

  const steps: Record<Step, { title: string; sub: string }> = {
    email: { title: 'Esqueceu a senha?', sub: 'Digite o e-mail da sua conta. Vamos mandar um código de 5 números.' },
    code: { title: 'Digite o código', sub: `Mandamos um código para ${email}. Ele vale por 15 minutos.` },
    password: { title: 'Crie uma senha nova', sub: 'Escolha uma senha com pelo menos 6 caracteres.' },
    done: { title: 'Senha nova criada!', sub: 'Tudo certo. Agora é só entrar com a senha nova.' },
  }

  return (
    <main className="auth-page wrap">
      <div className="auth-card card fade-up">
        <Link href="/entrar" className="auth-back">← Voltar para entrar</Link>
        <div className="logo auth-logo">
          <LogoIcon />
          <span className="logo-text" style={{ fontSize: '1.4rem' }}>CogniMente</span>
        </div>
        {step === 'done' && <div className="reset-ok" aria-hidden="true">✅</div>}
        <h1 className="auth-title">{steps[step].title}</h1>
        <p className="auth-sub">{steps[step].sub}</p>

        {step === 'email' && (
          <form className="stack" style={{ gap: '1rem' }} onSubmit={sendCode} noValidate>
            <div className="field">
              <label className="label" htmlFor="r-email">E-mail</label>
              <input id="r-email" type="email" className="input-field" placeholder="seu@email.com" value={email}
                onChange={e => setEmail(e.target.value)} autoComplete="email" />
            </div>
            {error && <div className="auth-error shake" role="alert">{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Enviando...' : 'Mandar código'}</button>
          </form>
        )}

        {step === 'code' && (
          <form className="stack" style={{ gap: '1rem' }} onSubmit={checkCode} noValidate>
            <div className="field">
              <label className="label" htmlFor="r-code">Código de 5 números</label>
              <input id="r-code" ref={codeInput} className="input-field code-input" inputMode="numeric" autoComplete="one-time-code"
                maxLength={5} placeholder="•••••" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 5))} />
            </div>
            {info && !error && <p className="note">{info} Olhe também a caixa de spam.</p>}
            {error && <div className="auth-error shake" role="alert">{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading || code.length !== 5}>{loading ? 'Conferindo...' : 'Confirmar código'}</button>
            <button type="button" className="link" style={{ alignSelf: 'center' }} disabled={wait > 0 || loading} onClick={() => sendCode()}>
              {wait > 0 ? `Mandar de novo em ${wait}s` : 'Não chegou? Mandar de novo'}
            </button>
            <button type="button" className="tut-skip" style={{ alignSelf: 'center' }} onClick={() => { setStep('email'); setError('') }}>Usar outro e-mail</button>
          </form>
        )}

        {step === 'password' && (
          <form className="stack" style={{ gap: '1rem' }} onSubmit={savePassword} noValidate>
            <div className="field">
              <label className="label" htmlFor="r-pass">Nova senha</label>
              <input id="r-pass" type="password" className="input-field" placeholder="Mínimo 6 caracteres" value={password}
                onChange={e => setPassword(e.target.value)} autoComplete="new-password" autoFocus />
            </div>
            <div className="field">
              <label className="label" htmlFor="r-confirm">Confirmar a senha</label>
              <input id="r-confirm" type="password" className="input-field" placeholder="Digite a mesma senha" value={confirm}
                onChange={e => setConfirm(e.target.value)} autoComplete="new-password" />
            </div>
            {error && <div className="auth-error shake" role="alert">{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Salvando...' : 'Salvar senha nova'}</button>
          </form>
        )}

        {step === 'done' && <Link href="/entrar" className="btn-primary">Entrar com a senha nova</Link>}
      </div>
    </main>
  )
}
