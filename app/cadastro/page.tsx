import AuthForm from '@/components/AuthForm'
import { roleFromParam } from '@/lib/roles'

export default async function CadastroPage({ searchParams }: { searchParams: Promise<{ perfil?: string | string[] }> }) {
  return <AuthForm kind="signup" initialRole={roleFromParam((await searchParams).perfil)} />
}
