import 'fake-indexeddb/auto'
import localforage from 'localforage'
import { repository } from '../src/data/repository.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('actualizaciones concurrentes, rechazo y recuperación', async () => {
  const a = repository(),
    b = repository()
  await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      (i % 2 ? a : b).change((s) => s.settings.dailyGoal++),
    ),
  )
  assert.equal((await a.read()).settings.dailyGoal, 40)
  await assert.rejects(b.change((s) => (s.settings.dailyGoal = -1)))
  assert.equal((await a.read()).revision, 10)
  await localforage
    .createInstance({ name: 'PrecioFlash' })
    .setItem('state', { version: 1 })
  assert.equal((await b.read()).revision, 9)
})
