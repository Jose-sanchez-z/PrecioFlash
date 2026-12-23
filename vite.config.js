import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwind from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 0 },
  plugins: [
    vue(),
    tailwind(),
    {
      name: 'offline',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        const worker = readFileSync('src/platform/sw.js', 'utf8')
        const files = [
          './',
          './flash.svg',
          './cards.svg',
          ...Object.keys(bundle).map((f) => './' + f),
        ]
        const key = createHash('sha256')
          .update(
            worker +
              JSON.stringify(files) +
              bundle['index.html'].source +
              readFileSync('public/flash.svg') +
              readFileSync('public/cards.svg'),
          )
          .digest('hex')
          .slice(0, 16)
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source:
            'const cacheName="precioflash-' +
            key +
            '", files=' +
            JSON.stringify(files) +
            ';\n' +
            worker,
        })
      },
    },
  ],
})
