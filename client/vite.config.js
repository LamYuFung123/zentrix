import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()],

  // API calls in src/ use relative paths (e.g. "/api/bookings") so the same
  // code works in production, where the built app and the API are served
  // from the same cPanel domain. Locally, `npm run dev` still runs the
  // client on Vite's own dev server (5173) and the API on Express (5050),
  // so this proxies /api/* to it — see server/.env's PORT if that changes.
  server: {
    proxy: {
      '/api': 'http://localhost:5050',
    },
  },

  build: {
    // Passenger requires DocumentRoot to be a `public` folder inside the
    // Node app root (PassengerAppRoot). Building straight into
    // server/public means `npm run build` here produces exactly what
    // needs to be deployed, in place, with server/ as the single
    // Application root on cPanel — no manual copy step.
    outDir: '../server/public',
    emptyOutDir: true,
  },
})
