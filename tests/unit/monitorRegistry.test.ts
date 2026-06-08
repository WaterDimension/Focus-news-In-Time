import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { createMonitor, listMonitors } from "../../src/monitoring/monitorRegistry.js";

function tempDirs(): void {
  const base = path.join(os.tmpdir(), `agnet-monitor-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  process.env.AGNET_DATA_DIR = path.join(base, "data");
  process.env.AGNET_KNOWLEDGE_DIR = path.join(base, "knowledge");
}

describe("monitor registry", () => {
  beforeEach(async () => {
    tempDirs();
    await fs.mkdir(process.env.AGNET_DATA_DIR!, { recursive: true });
    await fs.mkdir(process.env.AGNET_KNOWLEDGE_DIR!, { recursive: true });
  });

  it("defaults new monitors to ordinary follow with in-app threshold", async () => {
    const monitor = await createMonitor({ type: "person", query: "孙宇晨" });
    expect(monitor.followLevel).toBe("ordinary");
    expect(monitor.inAppThreshold).toBe(0.35);
    expect(monitor.emailThreshold).toBe(monitor.importanceThreshold);
  });

  it("stores special follow settings", async () => {
    const monitor = await createMonitor({ type: "event", query: "世界杯", followLevel: "special", email: "user@example.com", emailThreshold: 0.65 });
    expect(monitor.followLevel).toBe("special");
    expect(monitor.email).toBe("user@example.com");
    expect(monitor.emailThreshold).toBe(0.65);
    expect(await listMonitors()).toHaveLength(1);
  });
});
