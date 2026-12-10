import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { postSource } from './src/content/post-source.ts'

const pagesBase = process.env.GITHUB_PAGES_BASE
const base = pagesBase ? `${pagesBase.replace(/\/$/, '')}/` : '/'

const config = defineConfig({
  base,
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    postSource(),
    nitro(),
    tailwindcss(),
    tanstackStart({
      pages: [{ path: base }, { path: `${base}workshop` }],
      prerender: {
        enabled: Boolean(pagesBase),
        autoStaticPathsDiscovery: false,
        failOnError: true,
        filter: ({ path }) => !path.startsWith(`${base}assets/`) && !/[?#]/.test(path),
      },
    }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
})

export default config
