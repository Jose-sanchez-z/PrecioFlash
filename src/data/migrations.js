import { validateState } from './backup.js'
const migrations = new Map()
export function migrate(raw) {
  let s = structuredClone(raw)
  while (migrations.has(s?.version)) s = migrations.get(s.version)(s)
  if (s?.version !== 1) throw Error('Versión de respaldo incompatible.')
  if (!validateState(s))
    throw Error('Datos inválidos. Revisa los campos y los valores.')
  return s
}
