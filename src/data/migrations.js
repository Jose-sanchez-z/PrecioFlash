import { emptyStudy } from './study.js'
import { validateState, emptyGuide, VERSION } from './backup.js'
function fromV1(s) {
  const additions = emptyGuide()
  if (Object.keys(additions).some((key) => Object.hasOwn(s, key)))
    throw Error('Campos inesperados en la versión 1.')
  return { ...s, ...additions, version: 2 }
}
const migrations = new Map([[1, fromV1]])
export function migrate(raw) {
  let s = structuredClone(raw)
  while (migrations.has(s?.version)) s = migrations.get(s.version)(s)
  if (s?.version !== VERSION) throw Error('Versión de respaldo incompatible.')
  // Los respaldos de las dos primeras fases ya usaban v2.
  if (!Object.hasOwn(s, 'guideStudy')) s.guideStudy = emptyStudy()
  if (!validateState(s))
    throw Error('Datos inválidos. Revisa los campos y los valores.')
  return s
}
