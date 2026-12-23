import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths make the build work on GitHub Pages project sites
  // (https://<user>.github.io/<repo>/) without needing to hardcode a repo name.
  base: './',
  plugins: [react()],
  // `index.html` is the ready-to-publish site. `app.html` is the editable
  // source entry, so `npm run build` never overwrites the published page.
  build: { rollupOptions: { input: { index: 'app.html' } } },
})
