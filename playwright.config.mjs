// End-to-end tests: `npm run test:e2e`. Uses installed Microsoft Edge by default (no browser download);
// set PW_CHANNEL=chromium (after `npx playwright install chromium`) or chrome to use another browser.
import { defineConfig } from "@playwright/test";

const channel = process.env.PW_CHANNEL ?? "msedge";
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4174", ...(channel === "chromium" ? {} : { channel }), locale: "ar" },
  webServer: { command: "node scripts/serve.mjs 4174", url: "http://localhost:4174/", reuseExistingServer: true },
});
