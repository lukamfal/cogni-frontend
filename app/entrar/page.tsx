import AuthForm from '@/components/AuthForm'
import { roleFromParam } from '@/lib/roles'

export default async function EntrarPage({ searchParams }: { searchParams: Promise<{ perfil?: string | string[] }> }) {
  return <AuthForm kind="signin" initialRole={roleFromParam((await searchParams).perfil)} />
}
