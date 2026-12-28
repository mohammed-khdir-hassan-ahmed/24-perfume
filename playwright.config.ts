import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  globalSetup: "./tests/setup.ts",
  use: {
    baseURL: "http://127.0.0.1:3145",
    channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
    screenshot: "only-on-failure",
  },
});
