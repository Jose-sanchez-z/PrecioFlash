export function working(work, day, time) {
  const { start, end, days } = work
  if (start < end) return days.includes(day) && start <= time && time < end
  return (
    (days.includes(day) && time >= start) ||
    (days.includes((day + 6) % 7) && time < end)
  )
}
export function plan({ workSchedule: work, reminders, shiftEndPrompt: shift }) {
  const notices = []
  function add(day, time, body) {
    if (working(work, day, time)) return
    const [hour, minute] = time.split(':').map(Number)
    notices.push({
      id: 1000 + notices.length,
      title: 'PrecioFlash',
      body,
      schedule: {
        on: { weekday: day + 1, hour, minute, second: 0 },
        allowWhileIdle: true,
      },
    })
  }
  for (const r of reminders)
    if (r.enabled) for (const day of r.days) add(day, r.time, r.label)
  if (shift.enabled)
    for (const day of work.days)
      add(
        work.start < work.end ? day : (day + 1) % 7,
        shift.time,
        '¿Qué productos recordaste hoy? Regístralos',
      )
  return notices
}
