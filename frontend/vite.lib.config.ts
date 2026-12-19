import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Construit le bundle livré à Module A : `dist-lib/ai-page.js` (ESM),
 * `dist-lib/ai-page.umd.js` (script tag) et `dist-lib/ai-page.css`.
 * React est embarqué : le shell Angular n'a rien à installer.
 */
export default defineConfig({
  plugins: [react()],
  // Les libs ne reçoivent pas le remplacement automatique de NODE_ENV :
  // sans cela React embarque sa variante développement ET process est
  // indéfini dans le navigateur (erreur fatale une fois servi par Angular).
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    // Vite compare littéralement à "esbuild" : un booléen true est ignoré.
    minify: 'esbuild',
    sourcemap: false,
    lib: {
      entry: 'src/embed.tsx',
      name: 'DevGuardAiPage',
      formats: ['es', 'umd'],
      fileName: (format) => (format === 'es' ? 'ai-page.js' : 'ai-page.umd.js'),
      cssFileName: 'ai-page',
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.name && assetInfo.name.endsWith('.css')
            ? 'ai-page.css'
            : 'assets/[name][extname]',
      },
    },
  },
})
