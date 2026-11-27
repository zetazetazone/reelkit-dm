// The Unlock page (/admin/unlock) and the banner every console page shows when the free automated DMs run low or
// out. The page sends the owner to the Stripe Payment Link with this install's id, then asks the unlock server for
// the code every few seconds and saves it here, so the console unlocks by itself after paying. A code can also be
// pasted by hand (the server's /done page shows it).
import { esc, page, type Role } from "./admin";
import { LOCALE, tl } from "./i18n";
import { installId, plan, PRICE, paymentUrl, saveCode, UNLOCK_SERVER, type Plan } from "./license";
import type { Env } from "./setter";

const fmt = (n: number) => n.toLocaleString(LOCALE);

// The banner: from 80 % of the free DMs, and always while locked. Nothing once unlocked.
export function planBanner(p: Plan, onUnlockPage = false): string {
  if (p.unlocked || onUnlockPage || p.used < p.free * 0.8) return "";
  const text = p.locked
    ? tl("Your {free} free automated DMs are used up, so your automations are paused. Unlock Reelkit DM forever for {price}, one payment.", { free: fmt(p.free), price: PRICE })
    : tl("{used} of {free} free automated DMs used. Unlock Reelkit DM forever for {price}, one payment.", { used: fmt(p.used), free: fmt(p.free), price: PRICE });
  return `<div class="plan-ban${p.locked ? " locked" : ""}" role="status"><span>${text}</span><a href="/admin/unlock">${tl("Unlock")}</a></div>`;
}

export const PLAN_CSS = `
.plan-ban{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 16px;padding:12px 16px;border-radius:10px;
  background:color-mix(in srgb,var(--pri) 10%,var(--panel));border:1px solid color-mix(in srgb,var(--pri) 30%,transparent);font-size:14px;line-height:20px}
.plan-ban.locked{background:color-mix(in srgb,var(--red) 10%,var(--panel));border-color:color-mix(in srgb,var(--red) 35%,transparent)}
.plan-ban a{flex:none;font-weight:600;background:var(--pri);color:var(--prifg);padding:7px 14px;border-radius:8px;opacity:1}
.plan-ban a:hover{background:color-mix(in srgb,var(--pri) 88%,#000)}
.unl .meter{height:10px;border-radius:5px;background:var(--track);overflow:hidden;margin:12px 0 6px}
.unl .meter i{display:block;height:100%;background:var(--pri);border-radius:5px}
.unl .meter.full i{background:var(--red)}
.unl .buy{display:inline-flex;align-items:center;height:44px;padding:0 20px;margin:8px 0 4px;border-radius:10px;background:var(--pri);color:var(--prifg);font-weight:700;font-size:15px;opacity:1}
.unl .buy:hover{background:color-mix(in srgb,var(--pri) 88%,#000)}
.unl ul{margin:8px 0 0;padding-left:20px;color:var(--mut)}
.unl .ok{color:var(--green);font-weight:600}
.unl .bad{color:var(--red)}
@media (max-width:700px){.plan-ban{flex-direction:column;align-items:flex-start}}
`;

export async function unlockPage(env: Env, who: Role, msg: "" | "saved" | "bad" = ""): Promise<Response> {
  const p = await plan(env.DB);
  const install = await installId(env.DB);
  const pay = paymentUrl(install);
  const pct = Math.min(100, Math.round((p.used / p.free) * 100));
  const status = p.unlocked
    ? `<p class="ok">${tl("Unlocked forever. Thank you!")}</p><p class="note">${tl("Your automations send with no cap. Nothing else to do.")}</p>`
    : `<p>${p.locked ? tl("Your free automated DMs are used up. Your automations are paused until you unlock.") : tl("{used} of {free} free automated DMs used.", { used: fmt(p.used), free: fmt(p.free) })}</p>
<div class="meter${p.locked ? " full" : ""}" role="progressbar" aria-valuemin="0" aria-valuemax="${p.free}" aria-valuenow="${Math.min(p.used, p.free)}"><i style="width:${pct}%"></i></div>
<p class="note">${tl("Only messages sent by automations count. Your own replies in the Inbox, AI replies and Test runs are always free.")}</p>`;
  const buy = p.unlocked
    ? ""
    : `<div class="card"><h2>${tl("Unlock forever: {price}, one payment", { price: PRICE })}</h2>
<ul><li>${tl("No cap on automated DMs, forever")}</li><li>${tl("Every update included")}</li><li>${tl("No monthly fee")}</li></ul>
${
  pay && who === "admin"
    ? `<a class="buy" href="${esc(pay)}" target="_blank" rel="noopener" onclick="waitCode()">${tl("Pay {price} with Stripe", { price: PRICE })}</a>
<p class="note" id="wait" hidden>${tl("Waiting for your payment… This page unlocks by itself a few seconds after you pay.")}</p>`
    : `<p class="note">${who === "admin" ? tl("Payments aren't open yet. Check back soon.") : tl("Only the owner can unlock.")}</p>`
}
</div>
<form method="post" action="/admin/unlock" class="card"><h2>${tl("Have an unlock code?")}</h2>
<p class="note">${tl("After you pay, the payment page shows a code. Paste it here if this page didn't unlock by itself.")}</p>
${msg === "bad" ? `<p class="bad">${tl("That code isn't valid for this Reelkit DM.")}</p>` : ""}
<input name="code" autocomplete="off" spellcheck="false" placeholder="${tl("Unlock code")}" aria-label="${tl("Unlock code")}"${who === "admin" ? "" : " disabled"}>
${who === "admin" ? `<button>${tl("Unlock")}</button>` : ""}
<p class="note">${tl("This Reelkit DM's id: {id}", { id: `<code>${esc(install)}</code>` })}</p>
</form>
<script>
var claimUrl = ${JSON.stringify(`${UNLOCK_SERVER}/claim?install=${encodeURIComponent(install)}`)};
function poll() {
  fetch(claimUrl).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.code) return setTimeout(poll, 4000);
    var f = new FormData(); f.append("code", j.code);
    fetch("/admin/unlock", { method: "POST", body: f, redirect: "manual" }).then(function () { location.href = "/admin/unlock?saved=1"; });
  }).catch(function () { setTimeout(poll, 8000); });
}
function waitCode() { var w = document.getElementById("wait"); if (w) w.hidden = false; poll(); }
if (location.hash === "#wait") waitCode();
</script>`;
  const body = `<style>${PLAN_CSS}</style><div class="unl">
${msg === "saved" && p.unlocked ? `<div class="card"><p class="ok">${tl("Unlocked. Your automations are sending again.")}</p></div>` : ""}
<div class="card"><h2>${tl("Your plan")}</h2>${status}</div>
${buy}</div>`;
  return page("Profile", body, who, env, { title: tl("Unlock Reelkit DM") });
}

export async function unlockPost(env: Env, req: Request): Promise<Response> {
  const code = String((await req.formData()).get("code") ?? "");
  const ok = await saveCode(env.DB, code);
  return Response.redirect(new URL(ok ? "/admin/unlock?saved=1" : "/admin/unlock?bad=1", req.url).toString(), 303);
}
