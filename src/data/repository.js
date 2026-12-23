import localforage from 'localforage'
import { migrate } from './migrations.js'
import { emptyState, validateState, VERSION } from './backup.js'

let queue = Promise.resolve()
function exclusive(name, fn) {
  if (globalThis.navigator?.locks) return navigator.locks.request(name, fn)
  const result = queue.then(fn)
  queue = result.catch(() => {})
  return result
}
export function repository(name = 'PrecioFlash') {
  const db = localforage.createInstance({ name, driver: localforage.INDEXEDDB })
  async function load() {
    const raw = await db.getItem('state')
    if (raw === null)
      return migrate((await db.getItem('previous')) ?? emptyState())
    try {
      return migrate(raw)
    } catch (error) {
      if (raw?.version > VERSION) throw error
      const copy = await db.getItem('previous')
      if (!copy) throw error
      return migrate(copy)
    }
  }
  return {
    read: () => exclusive(name, load),
    change: (fn) =>
      exclusive(name, async () => {
        const before = await load(),
          after = structuredClone(before)
        fn(after)
        after.revision = before.revision + 1
        if (!validateState(after))
          throw Error('Datos inválidos. Revisa los campos y los valores.')
        await db.setItem('previous', before)
        await db.setItem('state', after)
        return { before, after }
      }),
  }
}
