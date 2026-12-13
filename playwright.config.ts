import { defineConfig, devices } from "@playwright/test";

// E2E (constitución IX). Requiere `npx supabase start` y `npm run build`; usa la inmobiliaria por defecto de .env.local.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1, // comparten la misma base de datos local
  retries: 0,
  use: { baseURL: "http://localhost:3100", locale: "es-CL", timezoneId: "America/Santiago" },
  projects: [
    { name: "movil", use: { ...devices["Pixel 7"] } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100/admin/login",
    reuseExistingServer: true,
  },
});
