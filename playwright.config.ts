import { defineConfig } from "@playwright/test";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
const demoTestCredentials = {
  username: process.env.DEMO_ADMIN_USERNAME || "test-owner",
  password: process.env.DEMO_ADMIN_PASSWORD || "test-password-2026",
  sessionSecret:
    process.env.DEMO_ADMIN_SESSION_SECRET ||
    "playwright-demo-session-secret-not-for-deployment",
};

Object.assign(process.env, {
  DEMO_ADMIN_USERNAME: demoTestCredentials.username,
  DEMO_ADMIN_PASSWORD: demoTestCredentials.password,
  DEMO_ADMIN_SESSION_SECRET: demoTestCredentials.sessionSecret,
  STORE_MODE: "demo",
});

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://localhost:3107", channel: "chrome", headless: true },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3107",
    url: "http://localhost:3107",
    reuseExistingServer: false,
    timeout: 60000,
    env: {
      STORE_MODE: "demo",
      DEMO_ADMIN_USERNAME: demoTestCredentials.username,
      DEMO_ADMIN_PASSWORD: demoTestCredentials.password,
      DEMO_ADMIN_SESSION_SECRET: demoTestCredentials.sessionSecret,
    },
  },
});
