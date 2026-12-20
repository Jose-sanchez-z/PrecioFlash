import { ref, computed, shallowRef } from 'vue'
import { emptyState } from './backup.js'
import { repository } from './repository.js'
import { dateKey, plus } from '../domain/dates.js'
import {
  active,
  categories,
  saveProduct,
  removeProduct,
} from '../domain/products.js'
const db = repository()
export const state = shallowRef(emptyState()),
  today = ref(dateKey()),
  toast = ref(''),
  undo = shallowRef(),
  tab = ref('Hoy'),
  sheet = ref(''),
  selected = ref(''),
  fatal = ref('')
export const settings = computed(() => state.value.settings),
  products = computed(() => active(state.value)),
  cats = computed(() => categories(products.value))
export const lastBackup = ref(localStorage.getItem('backup') || '')
export const stale = computed(() => {
  const oldest = Math.min(...state.value.products.map((p) => p.createdAt))
  const date =
    lastBackup.value ||
    (Number.isFinite(oldest) ? dateKey(new Date(oldest)) : '')
  return !!date && plus(date, 7) < today.value
})
export const current = computed(() =>
  state.value.products.find((p) => p.id === selected.value),
)
export function open(view, id = '') {
  selected.value = id
  sheet.value = view
}
export const startMode = ref('')
export function go(name, mode = '') {
  startMode.value = mode
  open('')
  tab.value = name
  window.scrollTo(0, 0)
}
let timer
export function notify(message, action) {
  clearTimeout(timer)
  toast.value = message
  undo.value = action
  timer = setTimeout(() => {
    toast.value = ''
    undo.value = null
  }, 6000)
}
const channel = window.BroadcastChannel
  ? new BroadcastChannel('precioflash')
  : null
export async function refresh() {
  try {
    state.value = await db.read()
  } catch (e) {
    fatal.value = 'No se pudo abrir el almacenamiento local. ' + e.message
  }
}
if (channel) channel.onmessage = refresh
window.addEventListener('focus', () => {
  today.value = dateKey()
  refresh()
})
setInterval(() => (today.value = dateKey()), 30000)
export async function change(fn, message, allowUndo = false) {
  try {
    const { before, after } = await db.change(fn)
    state.value = after
    channel?.postMessage(after.revision)
    if (message)
      notify(
        message,
        allowUndo
          ? () =>
              change((s) => {
                if (s.revision !== after.revision)
                  throw Error('Hay cambios posteriores. No se puede deshacer.')
                Object.assign(s, before)
              }, 'Cambio deshecho')
          : null,
      )
    return true
  } catch (e) {
    notify(e.message)
    return false
  }
}
export function examples() {
  return change(
    (s) => {
      const rows = [
        ['Camiseta Nube', 'Camisetas', 45, 39],
        ['Jean Horizonte', 'Pantalones', 85, 75],
        ['Camisa Aurora', 'Camisas', 65, 0],
        ['Camiseta Brisa', 'Camisetas', 38, 32],
        ['Jean Río', 'Pantalones', 95, 80],
        ['Camisa Sol', 'Camisas', 58, 48],
        ['Camiseta Arena', 'Camisetas', 52, 45],
        ['Camisa Coral', 'Camisas', 75, null],
      ]
      rows.forEach(([name, category, price, min], i) => {
        const code = 'PF-DEMO-' + i
        if (s.products.some((p) => p.id === code)) return
        saveProduct(
          s,
          {
            name,
            category,
            price: price * 1000,
            minPrice: min * 1000 || null,
            minState: min ? 'set' : min === 0 ? 'none' : 'unknown',
            description: 'Ejemplo ficticio',
            code: '',
            uncertain: false,
          },
          today.value,
        )
        s.products[0].id = code
        s.activity[today.value].added--
      })
    },
    'Ejemplos cargados',
    true,
  )
}
export const isDemo = (p) => /^PF-DEMO-\d$/.test(p.id)
export function clearExamples() {
  return change(
    (s) => s.products.filter(isDemo).forEach((p) => removeProduct(s, p.id)),
    'Ejemplos eliminados',
    true,
  )
}
