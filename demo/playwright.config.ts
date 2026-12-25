import { defineConfig, devices } from "@playwright/test";

// npm run build first. GPU=1 adds level A, which needs the installed Chrome and a graphics card.
const url = "http://localhost:3200";
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 3,
  use: { baseURL: url },
  projects: [
    { name: "chromium", testMatch: "pieces.spec.ts", use: devices["Desktop Chrome"] },
    { name: "firefox", testMatch: "pieces.spec.ts", use: devices["Desktop Firefox"] },
    { name: "webkit", testMatch: "pieces.spec.ts", use: devices["Desktop Safari"] },
    ...(process.env.GPU ? [{ name: "gpu", testMatch: "level-a.spec.ts", use: { ...devices["Desktop Chrome"], channel: "chrome", launchOptions: { args: ["--enable-gpu", "--use-angle=d3d11"] } } }] : []),
  ],
  webServer: { command: "npx next start -p 3200", url, reuseExistingServer: true },
});
