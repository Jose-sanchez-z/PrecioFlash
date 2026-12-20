import { createApp } from 'vue'
import { Capacitor } from '@capacitor/core'
import '@fontsource-variable/manrope'
import './styles/main.css'
import App from './App.vue'
import { refresh } from './data/store.js'
import { initNotifications } from './platform/notifications'
refresh().then(() => {
  createApp(App).mount('#app')
  if (Capacitor.isNativePlatform()) initNotifications()
})
if (
  import.meta.env.PROD &&
  !Capacitor.isNativePlatform() &&
  'serviceWorker' in navigator
)
  navigator.serviceWorker.register('./sw.js')
