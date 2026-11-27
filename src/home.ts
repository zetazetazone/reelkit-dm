// Home: how the DMs are doing. Messages in and out per day, who's new, and what people did with the automation DMs
// (opened, tapped, clicked a link, replied), for a range and against the range before it. Nothing here is about the AI
// setter: that has its own page (src/dashboard.ts aiPage). The reviewer login sees test threads only.
//
// Days are the viewer's own: the browser leaves its UTC offset in a `tz` cookie (theme.ts HEAD) and a range is whole
// local days ending today, so "7 days" is today plus the six before it and the chart's buckets match the calendar.

import { esc, page, type Role } from "./admin";
import { barRow, CHART_JS, lineChart } from "./charts";
import { agoLong, RANGE_LABEL, RANGES, type Range } from "./dashboard";
import * as db from "./db";
import { kindLabel, recentProblems } from "./health";
import { LOCALE, tl } from "./i18n";
import type { Env } from "./setter";
import { icon } from "./theme";

const DAY = 24 * 60 * 60 * 1000;
const SCOPE = `(?2 = 'admin' OR l.test = 1) AND l.members IS NULL`; // group chats aren't contacts
const NOT_TAP = `m.text NOT LIKE '[tapped]%'`; // a button tap lands as a lead message; it isn't one
const SOURCE: Record<string, string> = {
  comment: tl("Comment keyword"),
  dm: tl("DM keyword"),
  story: tl("Story reply"),
  mention: tl("Story mention"),
  welcome: tl("Welcome message"),
  none: tl("Started by another automation"),
};

interface Inbound {
  msgs: number;
  people: number;
}
interface Reach {
  people: number; // got at least one automation DM
  opened: number; // a read receipt covered it (only people who share receipts: a floor)
  tapped: number; // tapped any button or quick reply, link buttons included
  hadLink: number; // got a message with a link button (the only links that can be counted)
  linked: number; // opened one
  replied: number; // wrote back after it
}

export interface HomeWindow {
  since: number; // ms, start of the range (0 = all time)
  prev: number | null; // start of the range before it, null for all time
  days: number | null;
  today: number; // local day number of `now`
  off: number; // the viewer's UTC offset in ms (positive = behind UTC)
}

// The range as whole local days ending today.
export function homeWindow(range: Range, now: number, tzMin: number): HomeWindow {
  const off = tzMin * 60_000;
  const today = Math.floor((now - off) / DAY);
  if (range === "all") return { since: 0, prev: null, days: null, today, off };
  const days = RANGES[range] / DAY;
  const since = (today - days + 1) * DAY + off;
  return { since, prev: since - days * DAY, days, today, off };
}

const num = (n: number) => n.toLocaleString(LOCALE);
const rate = (part: number, whole: number) => (whole ? (100 * part) / whole : null);
const pct = (v: number | null) => (v === null ? "–" : `${(Math.round(v * 10) / 10).toLocaleString(LOCALE)}%`);

// "+12%", colored by direction, against the same number of days just before (the line above the tiles says so once).
// Rates compare in points. No prior range (all time) = the range's name.
function delta(cur: number | null, prev: number | null | undefined, kind: "count" | "pts", w: HomeWindow, label: string): string {
  if (w.days === null || prev === undefined) return `<small>${label}</small>`;
  if (cur === null || prev === null) return `<small>${tl("No earlier data")}</small>`;
  if (kind === "count" && !prev) return cur ? `<small class="up">${icon("up", 12, 2.4)}${tl("Up from 0")}</small>` : `<small>${tl("No change")}</small>`;
  const d = kind === "pts" ? Math.round((cur - prev) * 10) / 10 : Math.round((100 * (cur - prev)) / prev);
  if (!d) return `<small>${tl("No change")}</small>`;
  return `<small class="${d > 0 ? "up" : "down"}">${icon(d > 0 ? "up" : "down", 12, 2.4)}${d > 0 ? "+" : ""}${kind === "pts" ? tl("{d} pts", { d: d.toLocaleString(LOCALE) }) : `${d}%`}</small>`;
}

export async function homePage(env: Env, who: Role, range: Range, now: number, tzMin = 0): Promise<Response> {
  const D = env.DB;
  const w = homeWindow(range, now, tzMin);
  const one = async <T>(sql: string, ...binds: unknown[]) => (await D.prepare(sql).bind(...binds).first<T>()) as T;

  const inbound = (from: number, to: number) =>
    one<Inbound>(
      `SELECT COUNT(*) AS msgs, COUNT(DISTINCT m.subscriber_id) AS people FROM messages m JOIN leads l ON l.subscriber_id = m.subscriber_id
       WHERE m.role = 'lead' AND m.created_at >= ?1 AND m.created_at < ?3 AND ${NOT_TAP} AND ${SCOPE}`,
      from,
      who,
      to,
    );
  const fresh = async (from: number, to: number) =>
    (await one<{ n: number }>(`SELECT COUNT(*) AS n FROM leads l WHERE l.created_at >= ?1 AND l.created_at < ?3 AND ${SCOPE}`, from, who, to)).n;
  const reach = (from: number, to: number) =>
    one<Reach>(
      `SELECT COUNT(DISTINCT s.subscriber_id) AS people,
         COUNT(DISTINCT CASE WHEN s.seen_at IS NOT NULL THEN s.subscriber_id END) AS opened,
         COUNT(DISTINCT CASE WHEN EXISTS (SELECT 1 FROM flow_taps t WHERE t.send_id = s.id) THEN s.subscriber_id END) AS tapped,
         COUNT(DISTINCT CASE WHEN s.url IS NOT NULL OR (s.urls IS NOT NULL AND s.urls NOT IN ('', '{}')) THEN s.subscriber_id END) AS hadLink,
         COUNT(DISTINCT CASE WHEN s.clicked_at IS NOT NULL OR EXISTS (SELECT 1 FROM flow_taps t WHERE t.send_id = s.id
           AND (t.port = 'url' OR json_extract(s.urls, '$."' || t.port || '"') IS NOT NULL)) THEN s.subscriber_id END) AS linked,
         COUNT(DISTINCT CASE WHEN EXISTS (SELECT 1 FROM messages m WHERE m.subscriber_id = s.subscriber_id AND m.role = 'lead'
           AND m.created_at > s.created_at AND ${NOT_TAP}) THEN s.subscriber_id END) AS replied
       FROM flow_sends s JOIN leads l ON l.subscriber_id = s.subscriber_id
       WHERE s.status = 'sent' AND s.trigger_id > 0 AND s.created_at >= ?1 AND s.created_at < ?3 AND ${SCOPE}`,
      from,
      who,
      to,
    );

  const end = now + 1;
  const [inNow, newNow, reachNow] = [await inbound(w.since, end), await fresh(w.since, end), await reach(w.since, end)];
  const [inPrev, newPrev, reachPrev] = w.prev === null ? [null, null, null] : [await inbound(w.prev, w.since), await fresh(w.prev, w.since), await reach(w.prev, w.since)];

  // Messages per local day, both directions.
  const { results: daily } = await D.prepare(
    `SELECT CAST((m.created_at - ?3) / ${DAY} AS INTEGER) AS d, m.role, COUNT(*) AS n FROM messages m JOIN leads l ON l.subscriber_id = m.subscriber_id
     WHERE m.created_at >= ?1 AND ${NOT_TAP} AND ${SCOPE} GROUP BY d, m.role`,
  )
    .bind(w.since, who, w.off)
    .all<{ d: number; role: string; n: number }>();
  const first = w.days === null ? Math.min(w.today, ...daily.map((r) => r.d)) : w.today - w.days + 1;
  const span = w.today - first + 1;
  const weekly = span > 120; // all time on a long history: one point a week
  const size = weekly ? 7 : 1;
  const buckets = Math.ceil(span / size);
  const got = new Array<number>(buckets).fill(0);
  const sent = new Array<number>(buckets).fill(0);
  for (const r of daily) {
    const i = Math.floor((r.d - first) / size);
    if (i >= 0 && i < buckets) (r.role === "lead" ? got : sent)[i] += r.n;
  }
  const dayLabel = (d: number) => new Date(d * DAY).toLocaleDateString(LOCALE, { month: "short", day: "numeric", timeZone: "UTC" });
  const labels = got.map((_, i) => (weekly ? tl("Week of {date}", { date: dayLabel(first + i * size) }) : dayLabel(first + i)));
  const sentTotal = sent.reduce((a, b) => a + b, 0);

  // The automations that reached the most people in the range.
  const { results: top } = await D.prepare(
    `SELECT s.trigger_id AS id, COUNT(DISTINCT s.subscriber_id) AS people,
       COUNT(DISTINCT CASE WHEN s.seen_at IS NOT NULL THEN s.subscriber_id END) AS opened,
       COUNT(DISTINCT CASE WHEN EXISTS (SELECT 1 FROM flow_taps t WHERE t.send_id = s.id) THEN s.subscriber_id END) AS tapped
     FROM flow_sends s JOIN leads l ON l.subscriber_id = s.subscriber_id
     WHERE s.status = 'sent' AND s.trigger_id > 0 AND s.created_at >= ?1 AND ${SCOPE} GROUP BY s.trigger_id ORDER BY people DESC LIMIT 8`,
  )
    .bind(w.since, who)
    .all<{ id: number; people: number; opened: number; tapped: number }>();
  const { results: triggers } = await D.prepare(`SELECT id, name, keyword, source, enabled, deleted_at FROM triggers WHERE id > 0`).all<{
    id: number;
    name: string | null;
    keyword: string;
    source: string;
    enabled: number;
    deleted_at: number | null;
  }>();
  const byId = new Map(triggers.map((t) => [t.id, t]));
  const live = triggers.filter((t) => t.enabled && !t.deleted_at).length;

  const { results: starts } = await D.prepare(
    `SELECT t.source, COUNT(*) AS n FROM flow_starts f JOIN triggers t ON t.id = f.trigger_id JOIN leads l ON l.subscriber_id = f.subscriber_id
     WHERE f.status = 'sent' AND f.trigger_id > 0 AND f.created_at >= ?1 AND ${SCOPE} GROUP BY t.source ORDER BY n DESC`,
  )
    .bind(w.since, who)
    .all<{ source: string; n: number }>();
  const startTotal = starts.reduce((a, s) => a + s.n, 0);
  const comments = await one<{ total: number; sent: number | null; failed: number | null; queued: number | null }>(
    `SELECT COUNT(*) AS total, SUM(c.status = 'sent') AS sent, SUM(c.status = 'failed') AS failed, SUM(c.status = 'queued') AS queued
     FROM comments c WHERE c.created_at >= ?1 AND (?2 = 'admin' OR c.text LIKE '%settertest%')`,
    w.since,
    who,
  );

  const contacts = (await one<{ n: number }>(`SELECT COUNT(*) AS n FROM leads l WHERE ?1 = ?1 AND ${SCOPE}`, 0, who)).n;
  const open = (await one<{ n: number }>(`SELECT COUNT(*) AS n FROM leads l WHERE l.last_inbound_at > ?1 AND ${SCOPE}`, now - db.WINDOW_MS, who)).n;
  const problems = who === "admin" ? await recentProblems(D, now - DAY) : [];

  const label = RANGE_LABEL[range];
  const stat = (name: string, value: string, sub: string) => `<div class="stat"><div class="lbl">${name}</div><b>${value}</b>${sub}</div>`;
  const replyNow = rate(reachNow.replied, reachNow.people);
  const ctrNow = rate(reachNow.tapped, reachNow.people);
  const kpis = [
    stat(tl("Messages received"), num(inNow.msgs), delta(inNow.msgs, inPrev?.msgs, "count", w, label)),
    stat(tl("People who messaged"), num(inNow.people), delta(inNow.people, inPrev?.people, "count", w, label)),
    stat(tl("New contacts"), num(newNow), delta(newNow, newPrev ?? undefined, "count", w, label)),
    stat(tl("Automation reach"), num(reachNow.people), delta(reachNow.people, reachPrev?.people, "count", w, label)),
    stat(tl("Reply rate"), pct(replyNow), delta(replyNow, reachPrev ? rate(reachPrev.replied, reachPrev.people) : undefined, "pts", w, label)),
    stat(tl("Click-through rate"), pct(ctrNow), delta(ctrNow, reachPrev ? rate(reachPrev.tapped, reachPrev.people) : undefined, "pts", w, label)),
  ].join("");

  const chartVars = { range: label.toLowerCase(), received: num(inNow.msgs), sent: num(sentTotal) };
  const chart = lineChart(
    [
      { name: tl("Received"), color: "var(--pri)", values: got, fill: true },
      { name: tl("Sent"), color: "var(--series2)", values: sent },
    ],
    labels,
    {
      label: weekly ? tl("Messages per week, {range}: {received} received, {sent} sent", chartVars) : tl("Messages per day, {range}: {received} received, {sent} sent", chartVars),
      empty: tl("No messages in this range yet. They show up here as soon as someone DMs you."),
    },
  );

  const share = (n: number) => (reachNow.people ? n / reachNow.people : null);
  const funnel = reachNow.people
    ? [
        barRow(tl("Got an automation DM"), reachNow.people, 1),
        barRow(tl("Opened it"), reachNow.opened, share(reachNow.opened), tl("at least")),
        barRow(tl("Tapped a button"), reachNow.tapped, share(reachNow.tapped)),
        // Only link buttons go through our redirect; a link typed into the message text can't be counted.
        reachNow.hadLink ? barRow(tl("Opened a link button"), reachNow.linked, reachNow.linked / reachNow.hadLink, tl("of {n} who got one", { n: num(reachNow.hadLink) })) : "",
        barRow(tl("Replied"), reachNow.replied, share(reachNow.replied)),
        reachNow.hadLink ? "" : `<p class="foot-note">${tl("Link opens aren't shown: no link buttons went out. A link typed into a message can't be counted, a link button can.")}</p>`,
      ].join("")
    : `<p class="none">${tl("No automation DMs went out in this range.")}${who === "admin" ? ` ${tl("<a href=\"/admin/automations\">Set up an automation</a> and its numbers land here.")}` : ""}</p>`;

  const topRows = top
    .map((r) => {
      const t = byId.get(r.id);
      const name = t ? t.name || t.keyword : tl("Automation {id}", { id: r.id });
      const state = !t || t.deleted_at ? tl("In Trash") : t.enabled ? tl("Live") : tl("Off");
      return `<tr><td><a class="nm" href="/admin/flows/${r.id}">${esc(name)}</a><small>${esc(t ? (SOURCE[t.source] ?? t.source) : "")}${t?.keyword && t.keyword !== "*" && t.source !== "none" ? ` · ${esc(t.keyword)}` : ""} · ${state}</small></td>
<td class="r">${num(r.people)}</td><td class="r wide">${pct(rate(r.opened, r.people))}</td><td class="r wide">${num(r.tapped)}</td><td class="r">${pct(rate(r.tapped, r.people))}</td></tr>`;
    })
    .join("");
  const topTable = top.length
    ? `<table class="tbl"><thead><tr><th>${tl("Automation")}</th><th class="r">${tl("People")}</th><th class="r wide">${tl("Opened")}</th><th class="r wide">${tl("Clicked")}</th><th class="r">${tl("CTR")}</th></tr></thead><tbody>${topRows}</tbody></table>`
    : `<p class="none">${tl("Nothing ran in this range. Once an automation sends its first DM, it's ranked here by how many people it reached.")}</p>`;

  const startRows = starts.map((s) => barRow(SOURCE[s.source] ?? s.source, s.n, startTotal ? s.n / startTotal : null, "", true)).join("");
  const commentLine = comments.total
    ? `<p class="foot-note">${tl("{n} comments read", { n: num(comments.total) })} · ${tl("{n} got a DM", { n: num(comments.sent ?? 0) })}${
        comments.queued ? ` · ${tl("{n} waiting to send", { n: num(comments.queued) })}` : ""
      }${comments.failed ? ` · ${tl("{n} failed", { n: num(comments.failed) })}` : ""}</p>`
    : "";

  const problemsCard = problems.length
    ? `<div class="card"><div class="ph"><div><h2>${tl("Delivery problems")}</h2><p>${tl("What failed to send in the last 24 hours. Your phone gets an alert when one keeps happening.")}</p></div></div>
${problems.map((p) => `<div class="row"><span><b>${esc(kindLabel(p.kind))} ×${p.n}</b><br><small>${esc((p.detail ?? "").split("\n")[0].slice(0, 200))}</small></span><span class="st">${agoLong(now - p.last_at)}</span></div>`).join("")}</div>`
    : "";

  const ranges = (Object.keys(RANGES) as Range[])
    .map((r) => `<a href="?range=${r}"${r === range ? ' class="on" aria-current="true"' : ""} aria-label="${RANGE_LABEL[r]}"><span class="w">${r === "all" ? tl("All time") : tl("{n} days", { n: r.replace("d", "") })}</span><span class="n">${r === "all" ? tl("All") : r}</span></a>`)
    .join("");

  return page(
    "Dashboard",
    `<p class="meta"><span>${tl("<b>{n}</b> contacts", { n: num(contacts) })}</span><span>${tl("<b>{n}</b> automations live", { n: num(live) })}</span><span>${tl("<b>{n}</b> conversations open for replies", { n: num(open) })}</span>${
      w.days ? `<span class="cmp">${tl("Arrows compare with the {n} days before", { n: w.days })}</span>` : ""
    }</p>
<div class="stats">${kpis}</div>
<div class="cols"><div class="card"><div class="ph"><div><h2>${weekly ? tl("Messages per week") : tl("Messages per day")}</h2></div>
<div class="lgd"><span><i style="background:var(--pri)"></i>${tl("Received")}<b>${num(inNow.msgs)}</b></span><span><i style="background:var(--series2)"></i>${tl("Sent")}<b>${num(sentTotal)}</b></span></div></div>
${chart}</div>
<div class="card"><div class="ph"><div><h2>${tl("What people did with your automation DMs")}</h2><p>${tl("Share of everyone who got one.")}</p></div></div>${funnel}</div></div>
<div class="cols"><div class="card"><div class="ph"><div><h2>${tl("Top automations")}</h2></div><a href="/admin/automations">${tl("All automations")}</a></div>${topTable}</div>
<div class="card"><div class="ph"><div><h2>${tl("What started them")}</h2><p>${tl("Automation runs by trigger.")}</p></div></div>${startRows || `<p class="none">${tl("No runs in this range.")}</p>`}${commentLine}</div></div>
${problemsCard}${CHART_JS}`,
    who,
    env,
    { actions: `<nav class="seg" aria-label="${tl("Date range")}">${ranges}</nav>` },
  );
}
