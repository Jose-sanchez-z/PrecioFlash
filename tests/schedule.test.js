import test from 'node:test'
import assert from 'node:assert/strict'
import { working, plan } from '../src/domain/schedule.js'
import { emptyState } from '../src/data/backup.js'
test('turno diurno y días libres', () => {
  const work = { days: [1], start: '07:00', end: '15:00' }
  assert.ok(working(work, 1, '07:00'))
  assert.ok(!working(work, 1, '15:00'))
  assert.ok(!working(work, 2, '07:00'))
  assert.equal(plan(emptyState().settings).length, 14)
})
test('turno nocturno sábado a domingo, fin de turno y omisiones', () => {
  const work = { days: [6], start: '19:00', end: '07:00' }
  assert.ok(working(work, 6, '19:00') && working(work, 0, '06:59'))
  assert.ok(!working(work, 6, '05:00') && !working(work, 0, '07:00'))
  const notices = plan({
    ...emptyState().settings,
    workSchedule: work,
    shiftEndPrompt: { enabled: true, time: '07:00' },
  })
  assert.equal(notices.length, 13)
  assert.deepEqual(notices.at(-1).schedule, {
    on: { weekday: 1, hour: 7, minute: 0, second: 0 },
    allowWhileIdle: true,
  })
  assert.equal(new Set(notices.map((n) => n.id)).size, 13)
})
test('días vacíos, aviso desactivado y fin de turno bloqueado', () => {
  const settings = emptyState().settings
  settings.reminders[0].enabled = false
  settings.reminders[1].days = []
  settings.shiftEndPrompt = { enabled: true, time: '10:00' }
  assert.deepEqual(plan(settings), [])
  settings.workSchedule.days = []
  assert.deepEqual(plan(settings), [])
})
