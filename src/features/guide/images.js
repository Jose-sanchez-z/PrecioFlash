const images = import.meta.glob('../../assets/garments/*.webp', {
  eager: true,
  import: 'default',
})
export const picture = (g) =>
  images['../../assets/garments/' + g.image + '.webp']
