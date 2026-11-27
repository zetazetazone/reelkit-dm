import { describe, expect, it } from "vitest";
import { assertCanSend, FREE_DMS, installId, LockedError, plan, saveCode, usedDms, validCode } from "../src/license";
import { makeD1 } from "./d1shim";

async function sent(d: D1Database, n: number, o: { trigger?: number; part?: number; status?: string } = {}) {
  for (let i = 0; i < n; i++)
    await d
      .prepare(`INSERT INTO flow_sends (trigger_id, node_id, part, subscriber_id, status, created_at) VALUES (?1, 'm0', ?2, ?3, ?4, 1)`)
      .bind(o.trigger ?? 1, o.part ?? 0, `lead${i}`, o.status ?? "sent")
      .run();
}

describe("free tier", () => {
  it("counts only sent automated messages: not extra bubbles, failures or test runs", async () => {
    const d = makeD1();
    await sent(d, 3);
    await sent(d, 2, { part: 1 });
    await sent(d, 2, { status: "failed" });
    await sent(d, 2, { trigger: -5 });
    expect(await usedDms(d)).toBe(3);
  });

  it("keeps the install id once made", async () => {
    const d = makeD1();
    const id = await installId(d);
    expect(id).toMatch(/^rkdm_[a-z0-9]{8,}$/);
    expect(await installId(d)).toBe(id);
  });

  it(`pauses automations at ${FREE_DMS} automated DMs, but lets test runs through`, async () => {
    const d = makeD1();
    await d.prepare(`INSERT INTO settings (key, value) VALUES ('install_id', 'rkdm_test')`).run();
    await sent(d, FREE_DMS - 1);
    await expect(assertCanSend(d, 1)).resolves.toBeUndefined();
    await sent(d, 1);
    expect((await plan(d)).locked).toBe(true);
    await expect(assertCanSend(d, 1)).rejects.toBeInstanceOf(LockedError);
    await expect(assertCanSend(d, -3)).resolves.toBeUndefined();
    // The message must not look like a rate limit, or comments.ts retries it for hours.
    expect(String(new LockedError())).not.toMatch(/rate|limit|too many|temporar|try again/i);
  });

  it("refuses a code that wasn't signed for this install", async () => {
    const d = makeD1();
    expect(await validCode("rkdm_test", "AAAA")).toBe(false);
    expect(await saveCode(d, "not-a-code")).toBe(false);
    expect((await plan(d)).unlocked).toBe(false);
  });
});
