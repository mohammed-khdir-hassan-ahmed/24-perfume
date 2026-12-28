import type { FullConfig } from "@playwright/test";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import path from "node:path";

export default async function setup(config: FullConfig) {
  const url = new URL(config.projects[0].use.baseURL!);
  const resolve = createRequire(path.join(process.cwd(), "package.json")).resolve;
  process.env.E2E_PASSWORD = randomUUID();

  // Keep a handle to the actual Next process so Windows doesn't leave a shell's child running.
  const server = spawn(process.execPath, [
    resolve("next/dist/bin/next"), "start", "-H", url.hostname, "-p", url.port,
  ], {
    windowsHide: true,
    stdio: ["ignore", "pipe", "inherit"],
    env: {
      ...process.env,
      ADMIN_USERNAME: "tester",
      ADMIN_PASSWORD: process.env.E2E_PASSWORD,
      CATALOG_DIRECTORY: ".next/test-catalog/" + randomUUID(),
    },
  });
  const stop = () => { server.kill(); };
  try {
    await new Promise<void>((ready, fail) => {
      const timer = setTimeout(() => fail(new Error("Test server failed to start")), 30000);
      server.once("error", error => { clearTimeout(timer); fail(error); });
      server.once("exit", code => { clearTimeout(timer); fail(new Error("Next exited: " + code)); });
      server.stdout.on("data", chunk => {
        if (chunk.toString().includes("Ready in")) {
          clearTimeout(timer);
          ready();
        }
      });
    });
    return stop;
  } catch (error) {
    stop();
    throw error;
  }
}
