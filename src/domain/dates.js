export function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    ...[date.getMonth() + 1, date.getDate()].map((n) =>
      String(n).padStart(2, '0'),
    ),
  ].join('-')
}
export function plus(key, n) {
  const d = new Date(key + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return dateKey(d)
}
export function streak(activity, key, field = 'answered') {
  let count = 0
  if (!activity[key]?.[field]) key = plus(key, -1)
  while (activity[key]?.[field]) {
    count++
    key = plus(key, -1)
  }
  return count
}
