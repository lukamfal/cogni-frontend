import type { Role } from '@/lib/api'

/** The ?perfil= in the address: "acompanhante" picks caregiver, anything else the patient. */
export function roleFromParam(perfil?: string | string[]): Role {
  return perfil === 'acompanhante' ? 'caregiver' : 'elder'
}
