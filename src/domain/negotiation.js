export function floorPrice(p) {
  if (p.minState === 'unknown') throw Error('Falta confirmar el mínimo.')
  return p.minState === 'none' ? p.price : p.minPrice
}
export const accept = (p, offer) => offer >= floorPrice(p)
export function offerFor(p, rng = Math.random) {
  const min = floorPrice(p),
    roll = rng()
  if (roll < 0.25) return p.price + Math.floor(rng() * 4) * 1000
  if (roll < 0.6) return min + Math.floor(rng() * (p.price - min))
  const cut = [500, 1000, Math.ceil(min * 0.02), Math.ceil(min * rng() * 0.25)][
    Math.floor(rng() * 4)
  ]
  return Math.max(0, min - Math.max(1, cut))
}
