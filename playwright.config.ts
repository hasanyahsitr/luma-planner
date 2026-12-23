import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL: "http://127.0.0.1:4182", locale: "tr-TR" },
  webServer: {
    command: "node scripts/serve.mjs",
    env: { PORT: "4182" },
    url: "http://127.0.0.1:4182",
  },
});
