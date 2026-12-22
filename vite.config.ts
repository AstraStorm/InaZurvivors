import { defineConfig, type Plugin } from 'vite';

// (author, 2026-12-22) each build has its own id: compiled in as __BUILD_ID__ and written to dist/version.json, so a game
// left open notices that a newer version went live (src/ui/appUpdate.ts)
const BUILD_ID = Date.now().toString(36);
const versionFile = (): Plugin => ({
  name: 'version-json',
  apply: 'build',
  generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) }); },
});

export default defineConfig(() => ({
  // 2026-11-10: the game lives at the root of its own domain (inazurvivors.com), no longer under /InaZurvivors/
  base: '/',
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  plugins: [versionFile()],
  // no live reload: saving a file must never restart a run in progress
  // 127.0.0.1 explicitly: plain 'localhost' made Node listen on IPv6 [::1] only, so http://127.0.0.1:5173 did not answer
  // (http://localhost:5173 still works: the browser falls back to 127.0.0.1)
  server: { host: '127.0.0.1', port: 5173, open: false, hmr: false },
  preview: { host: '127.0.0.1' },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
}) as never);
