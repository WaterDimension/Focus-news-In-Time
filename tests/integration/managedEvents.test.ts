import { describe, expect, it } from "vitest";

function shouldBreakOnIdle(event: { type: string; stop_reason?: { type?: string } }): boolean {
  return event.type === "session.status_idle" && event.stop_reason?.type !== "requires_action";
}

describe("managed agent idle gate", () => {
  it("does not break when idle requires action", () => {
    expect(shouldBreakOnIdle({ type: "session.status_idle", stop_reason: { type: "requires_action" } })).toBe(false);
  });

  it("breaks when idle is terminal", () => {
    expect(shouldBreakOnIdle({ type: "session.status_idle", stop_reason: { type: "end_turn" } })).toBe(true);
  });
});
