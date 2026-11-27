// The free tier and the one-time unlock. Every install gets FREE_DMS automated DMs (messages sent by automations;
// replies typed by hand in the Inbox and the AI's replies never count, and neither do Test runs). After that,
// automations pause until the owner pays once (US$29.99) through PAYMENT_LINK. The unlock server
// (UNLOCK_SERVER, repo reelkit-dm-license) signs the install's id with Ed25519 when Stripe reports the payment; the
// console stores that code and checks it here, offline, with PUBLIC_KEY. Nothing phones home while the code is valid.
import * as db from "./db";

export const FREE_DMS = 1000;
export const PRICE = "US$29.99";
export const PAYMENT_LINK = "https://buy.stripe.com/aFabJ3dcg419cAh4oD6Vq00"; // Reelkit's Stripe account, US$29.99 once
export const UNLOCK_SERVER = "https://unlock.reelkit.video";
const PUBLIC_KEY = "FGmMgVPp0FRRDOauGc8a7PI3Bk0-J4n9KSp-NSeIhOU"; // Ed25519, raw 32 bytes, base64url

export class LockedError extends Error {
  constructor() {
    // No "limit" or "rate" in the text: comments.ts would take it for an Instagram rate limit and retry for hours.
    super(`locked: the ${FREE_DMS} free automated DMs are used up; unlock at /admin/unlock`);
  }
}

const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function validCode(install: string, code: string): Promise<boolean> {
  try {
    const key = await crypto.subtle.importKey("raw", fromB64url(PUBLIC_KEY), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, key, fromB64url(code.trim()), new TextEncoder().encode(`reelkit-dm unlock v1 ${install}`));
  } catch {
    return false;
  }
}

// This install's id, made the first time anyone asks. It goes to Stripe as client_reference_id.
export async function installId(d: D1Database): Promise<string> {
  const have = await db.getSetting(d, "install_id");
  if (have) return have;
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const id = "rkdm_" + [...bytes].map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, 20);
  await d.prepare(`INSERT INTO settings (key, value) VALUES ('install_id', ?1) ON CONFLICT (key) DO NOTHING`).bind(id).run();
  return (await db.getSetting(d, "install_id")) ?? id;
}

// Automated DMs sent so far: one per message card that went out (a card's extra bubbles don't count again), test
// runs (negative automation ids) left out.
export async function usedDms(d: D1Database): Promise<number> {
  const row = await d.prepare(`SELECT COUNT(*) AS n FROM flow_sends WHERE status = 'sent' AND part = 0 AND trigger_id > 0`).first<{ n: number }>();
  return row?.n ?? 0;
}

export async function unlocked(d: D1Database): Promise<boolean> {
  const code = await db.getSetting(d, "unlock_code");
  return Boolean(code && (await validCode(await installId(d), code)));
}

export interface Plan {
  used: number;
  free: number;
  unlocked: boolean;
  locked: boolean; // free DMs used up and not unlocked: automations are paused
}

export async function plan(d: D1Database): Promise<Plan> {
  const isUnlocked = await unlocked(d);
  const used = isUnlocked ? 0 : await usedDms(d);
  return { used, free: FREE_DMS, unlocked: isUnlocked, locked: !isUnlocked && used >= FREE_DMS };
}

// Called before every automated DM. Test runs always go through, so a locked owner can still try their flows.
export async function assertCanSend(d: D1Database, triggerId: number): Promise<void> {
  if (triggerId < 0) return;
  if ((await plan(d)).locked) throw new LockedError();
}

// Stores a code if it is valid for this install. False = wrong code (another install's, or mistyped).
export async function saveCode(d: D1Database, code: string): Promise<boolean> {
  const clean = code.trim();
  if (!(await validCode(await installId(d), clean))) return false;
  await db.setSetting(d, "unlock_code", clean);
  return true;
}

export const paymentUrl = (install: string) => (PAYMENT_LINK.startsWith("https://") ? `${PAYMENT_LINK}?client_reference_id=${encodeURIComponent(install)}` : null);
