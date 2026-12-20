// Capacitor regenerates android/ in CI. Keep native customizations reproducible.
import { readFileSync, writeFileSync } from 'node:fs'
if (process.env.CAPACITOR_PLATFORM_NAME === 'android') {
  const root = 'android/app/src/main/'
  const path = root + 'AndroidManifest.xml'
  let manifest = readFileSync(path, 'utf8')
    .replace('android:allowBackup="true"', 'android:allowBackup="false"')
    .replace(
      /android:(icon|roundIcon)="[^"]*"/g,
      'android:$1="@drawable/precioflash"',
    )
  for (const permission of [
    'POST_NOTIFICATIONS',
    'SCHEDULE_EXACT_ALARM',
    'VIBRATE',
  ]) {
    if (!manifest.includes('android.permission.' + permission + '"'))
      manifest = manifest.replace(
        '</manifest>',
        '    <uses-permission android:name="android.permission.' +
          permission +
          '" />\n</manifest>',
      )
  }
  writeFileSync(path, manifest)
  writeFileSync(
    root + 'res/drawable/precioflash.xml',
    `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
 <path android:fillColor="#FFB632" android:pathData="M0,0H108V108H0Z"/>
 <path android:fillColor="#161410" android:pathData="M62,24L30,58H50L46,84L78,46H56Z"/>
</vector>`,
  )
  const styles = root + 'res/values/styles.xml'
  writeFileSync(
    styles,
    readFileSync(styles, 'utf8').replace(
      '<item name="android:background">@drawable/splash</item>',
      '<item name="windowSplashScreenBackground">#101113</item><item name="windowSplashScreenAnimatedIcon">@drawable/precioflash</item>',
    ),
  )
}
