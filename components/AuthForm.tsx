'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import LogoIcon from '@/components/LogoIcon'
import type { Role } from '@/lib/api'

const ROLES: { id: Role; param: string; icon: string; name: string; desc: string }[] = [
  { id: 'elder', param: 'paciente', icon: '🎮', name: 'Paciente', desc: 'Jogar e exercitar a mente' },
  { id: 'caregiver', param: 'acompanhante', icon: '👀', name: 'Acompanhante', desc: 'Ver o progresso de um familiar' },
]

/** Shared sign-in / sign-up card. */
export default function AuthForm({ kind, initialRole = 'elder' }: { kind: 'signin' | 'signup'; initialRole?: Role }) {
  const up = kind === 'signup'
  const { login, register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState<Role>(initialRole)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (up && !name.trim()) { setError('Digite seu nome.'); return }
    if (!email.includes('@')) { setError('Digite um e-mail válido, como voce@email.com.'); return }
    if (password.length < 6) { setError('A senha precisa ter ao menos 6 caracteres.'); return }
    setError('')
    setLoading(true)
    try {
      if (up) await register(name.trim(), email.trim(), password, role)
      else await login(email.trim(), password, role)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : up ? 'Erro ao cadastrar' : 'Erro ao entrar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page wrap">
      <form className="auth-card card fade-up" onSubmit={submit} noValidate>
        <Link href="/" className="auth-back">← Voltar ao início</Link>
        <div className="logo auth-logo">
          <LogoIcon />
          <span className="logo-text" style={{ fontSize: '1.4rem' }}>CogniMente</span>
        </div>
        <h1 className="auth-title">{up ? 'Criar conta grátis' : 'Bem-vindo de volta!'}</h1>
        <p className="auth-sub">{up ? 'Como você vai usar o CogniMente?' : 'Você vai entrar como:'}</p>

        <div className="role-pick" role="radiogroup" aria-label={up ? 'Como você vai usar o CogniMente' : 'Entrar como'}>
          {ROLES.map(o => (
            <button key={o.id} type="button" role="radio" aria-checked={role === o.id} className={`role-opt ${role === o.id ? 'sel' : ''}`} onClick={() => { setRole(o.id); setError('') }}>
              <span className="role-icon">{o.icon}</span>
              <span className="role-name">{o.name}</span>
              <span className="role-desc">{o.desc}</span>
            </button>
          ))}
        </div>
        {up && role === 'caregiver' && (
          <p className="role-note">Depois do cadastro, você pede para acompanhar pelo e-mail da pessoa. Ela precisa permitir.</p>
        )}

        {up && (
          <div className="field">
            <label className="label" htmlFor="a-name">Seu nome</label>
            <input id="a-name" className="input-field" placeholder="Ex: Maria da Silva" value={name} onChange={e => setName(e.target.value)} required autoComplete="name" />
          </div>
        )}
        <div className="field">
          <label className="label" htmlFor="a-email">E-mail</label>
          <input id="a-email" type="email" className="input-field" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div className="field">
          <label className="label" htmlFor="a-pass">Senha</label>
          <input
            id="a-pass" type="password" className="input-field"
            placeholder={up ? 'Mínimo 6 caracteres' : '••••••••'}
            value={password} onChange={e => setPassword(e.target.value)} required
            autoComplete={up ? 'new-password' : 'current-password'}
          />
        </div>

        {error && <div className="auth-error shake" role="alert">{error}</div>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (up ? 'Criando conta...' : 'Entrando...') : (up ? 'Criar conta grátis' : `Entrar como ${role === 'caregiver' ? 'acompanhante' : 'paciente'}`)}
        </button>

        {!up && <Link href="/esqueci-senha" className="link" style={{ alignSelf: 'center' }}>Esqueci a senha</Link>}

        {up && (
          <p className="auth-switch" style={{ fontSize: '.8rem' }}>
            Ao criar a conta, você confirma que leu o <Link href="/aviso" className="link" target="_blank">aviso importante</Link>:
            o CogniMente é um jogo e não substitui atendimento médico.
          </p>
        )}

        <p className="auth-switch">
          {up ? 'Já tem conta?' : 'Não tem conta?'}{' '}
          <Link href={`${up ? '/entrar' : '/cadastro'}?perfil=${ROLES.find(o => o.id === role)!.param}`} className="link">{up ? 'Entrar' : 'Cadastre-se grátis'}</Link>
        </p>
      </form>
    </main>
  )
}
