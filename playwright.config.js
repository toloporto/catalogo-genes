import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT) || 8080;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry"
  },
  webServer: {
    command: `npx http-server . -p ${port}`,
    port,
    reuseExistingServer: !process.env.CI
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } }
  ]
});
