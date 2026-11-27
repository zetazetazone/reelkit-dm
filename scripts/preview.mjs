// A local preview of the console with sample data, for working on the UI without touching the live Worker or its
// database. Builds a throwaway D1 under .wrangler/preview (schema + every migration + scripts/preview-seed.mjs) the
// first time, then runs `wrangler dev --local`. Log in at http://localhost:8791/login with the password in .dev.vars
// (created here if missing; preview only, git-ignored).
//
//   npm run preview               # start (builds the sample database if it isn't there)
//   npm run preview -- --reset    # rebuild the sample database first
//
// Plain Node, not bash: on Windows, npm's "bash" can be WSL's Linux bash, which can't run the Windows copy of wrangler.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const at = (...p) => join(ROOT, ...p);
const DIR = at(".wrangler", "preview");
const WRANGLER = at("node_modules", "wrangler", "bin", "wrangler.js");
const PORT = process.env.PORT || "8791";

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: "inherit", ...opts });
  if (r.status !== 0) {
    console.error(`\nPreview stopped: \`${[cmd, ...args].join(" ")}\` failed.`);
    process.exit(r.status ?? 1);
  }
  return r;
}
const wrangler = (args, opts) => run(process.execPath, [WRANGLER, ...args], opts);

if (!existsSync(WRANGLER)) run(process.platform === "win32" ? "npm.cmd" : "npm", ["install", "--no-audit", "--no-fund"], { shell: process.platform === "win32" });
if (!existsSync(at("wrangler.jsonc"))) run(process.execPath, [at("scripts", "setup.mjs"), "prepare"]);

const db = readFileSync(at("wrangler.jsonc"), "utf8").match(/"database_name":\s*"([^"]+)"/)[1];
if (process.argv.includes("--reset") || !existsSync(join(DIR, "seeded"))) {
  console.log("Building the sample database (once)…");
  rmSync(DIR, { recursive: true, force: true });
  mkdirSync(DIR, { recursive: true });
  const exec = (file) => wrangler(["d1", "execute", db, "--local", "--persist-to", DIR, "-y", "--file", file], { stdio: ["ignore", "ignore", "inherit"] });
  exec(at("schema.sql"));
  for (const f of readdirSync(at("migrations")).filter((f) => f.endsWith(".sql")).sort()) exec(at("migrations", f));
  const seed = spawnSync(process.execPath, [at("scripts", "preview-seed.mjs")], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (seed.status !== 0) {
    console.error(seed.stderr);
    process.exit(1);
  }
  writeFileSync(join(DIR, "seed.sql"), seed.stdout);
  exec(join(DIR, "seed.sql"));
  writeFileSync(join(DIR, "seeded"), "");
}

if (!existsSync(at(".dev.vars"))) {
  const pw = `preview-${randomBytes(6).toString("hex")}`;
  writeFileSync(
    at(".dev.vars"),
    `ADMIN_PASSWORD=${pw}\nREVIEW_PASSWORD=preview-review\nINBOUND_SECRET=dev\nMETA_VERIFY_TOKEN=dev\nMETA_APP_SECRET=dev-app-secret\nANTHROPIC_API_KEY=dev\n`,
  );
  console.log("Created .dev.vars: the preview's login password is its ADMIN_PASSWORD.");
}
const password = readFileSync(at(".dev.vars"), "utf8").match(/^ADMIN_PASSWORD=(.*)$/m)?.[1]?.trim();
console.log(`\nOpen http://localhost:${PORT}/login   password: ${password}   (Ctrl+C stops it)\n`);
wrangler(["dev", "--local", "--port", PORT, "--persist-to", DIR]);
