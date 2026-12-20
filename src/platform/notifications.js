import { LocalNotifications as plugin } from '@capacitor/local-notifications'
import { ref, watch } from 'vue'
import { plan, working } from '../domain/schedule.js'
import { settings, notify } from '../data/store.js'
export const allowed = ref(false),
  exact = ref(true),
  status = ref('')
let queue = Promise.resolve()
export function schedule() {
  queue = queue
    .then(async () => {
      const pending = await plugin.getPending()
      if (pending.notifications.length)
        await plugin.cancel({
          notifications: pending.notifications.map(({ id }) => ({ id })),
        })
      allowed.value = (await plugin.checkPermissions()).display === 'granted'
      if (!allowed.value) {
        status.value = 'Activa los permisos para recibir avisos.'
        return
      }
      if (plugin.checkExactNotificationSetting) {
        try {
          exact.value =
            (await plugin.checkExactNotificationSetting()).exact_alarm ===
            'granted'
        } catch {
          exact.value = false
        }
      }
      const notifications = plan(settings.value)
      if (notifications.length) await plugin.schedule({ notifications })
      status.value =
        notifications.length + ' avisos semanales fuera del horario laboral.'
    })
    .catch(() => {
      status.value =
        'No se pudieron actualizar los avisos. Revisa los permisos.'
      notify(status.value)
    })
  return queue
}
export function initNotifications() {
  watch(() => JSON.stringify(settings.value), schedule, { immediate: true })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) schedule()
  })
}
export async function permission() {
  try {
    await plugin.requestPermissions()
    await schedule()
  } catch {
    notify('Activa las notificaciones en los ajustes de Android.')
  }
}
export async function exactPermission() {
  try {
    await plugin.changeExactNotificationSetting()
    await schedule()
  } catch {
    notify('Revisa Alarmas y recordatorios en Android.')
  }
}
export async function testNotice() {
  const now = new Date()
  if (
    working(
      settings.value.workSchedule,
      now.getDay(),
      now.toTimeString().slice(0, 5),
    )
  )
    return notify('El aviso de prueba está bloqueado durante el turno.')
  try {
    if (!allowed.value) await permission()
    if (allowed.value)
      await plugin.schedule({
        notifications: [
          { id: 1, title: 'PrecioFlash', body: '¡Los avisos funcionan!' },
        ],
      })
  } catch {
    notify('No se pudo enviar la prueba.')
  }
}
