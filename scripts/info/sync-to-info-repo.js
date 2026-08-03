#!/usr/bin/env node
/**
 * Sync info portals sources to mirror repo eazpire/eazpire-info
 * Usage: node scripts/info/sync-to-info-repo.js
 *
 * Token: INFO_REPO_PUSH_TOKEN, MAP/BRAND/PARTNER/ANDROID_REPO_PUSH_TOKEN, GITHUB_TOKEN, GH_TOKEN
 */

const { execSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.join(__dirname, "../..");
const REPO_OWNER = (process.env.INFO_REPO_OWNER || "eazpire").trim();
const REPO_NAME = "eazpire-info";

const COPY_PATHS = [
  "universe-portal",
  "roadmap-portal",
  "info-static",
  "src/info-worker.js",
  "src/features/info",
  "src/utils/response.js",
  "wrangler-info.toml",
  "scripts/utils/sync-info-static.js",
  "scripts/utils/ensure-info-dns.cjs",
  "scripts/info",
  "docs/deployment/info-portals.md",
];

function loadLocalEnv() {
  for (const name of [".dev.vars", ".env", ".env.local"]) {
    const p = path.join(ROOT, name);
    if (!fs.existsSync(p)) continue;
    try {
      for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
        const m = line.match(/^([^#=]+)=(.*)$/);
        if (!m) continue;
        const key = m[1].trim();
        if (process.env[key]) continue;
        let val = m[2].trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        process.env[key] = val;
      }
    } catch (_) {}
  }
}

function resolvePushToken() {
  for (const key of [
    "INFO_REPO_PUSH_TOKEN",
    "MAP_REPO_PUSH_TOKEN",
    "BRAND_REPO_PUSH_TOKEN",
    "PARTNER_REPO_PUSH_TOKEN",
    "ANDROID_REPO_PUSH_TOKEN",
    "GITHUB_TOKEN",
    "GH_TOKEN",
  ]) {
    const value = String(process.env[key] || "").trim();
    if (value) return { value, source: key };
  }
  return null;
}

function failMissingToken() {
  console.error(`
❌ Kein GitHub Push-Token für ${REPO_OWNER}/${REPO_NAME}.

GitHub Actions → Secrets:
  • INFO_REPO_PUSH_TOKEN — oder ANDROID/MAP/PARTNER Fallback

Lokal: Token in .dev.vars, dann npm run info:sync
Docs: docs/deployment/info-portals.md
`);
  process.exit(1);
}

loadLocalEnv();
const tokenInfo = resolvePushToken();
if (!tokenInfo) failMissingToken();

const TOKEN = tokenInfo.value;
const REPO_URL = `https://x-access-token:${TOKEN}@github.com/${REPO_OWNER}/${REPO_NAME}.git`;
const SYNC_DIR =
  process.env.INFO_SYNC_DIR ||
  (process.env.GITHUB_ACTIONS === "true"
    ? path.join(os.tmpdir(), `eazpire-info-sync-${process.env.GITHUB_RUN_ID || Date.now()}`)
    : path.join(ROOT, "eazpire-info-sync"));

function redact(cmd) {
  return cmd.replace(REPO_URL, `https://***@github.com/${REPO_OWNER}/${REPO_NAME}.git`);
}

function run(cmd, cwd = ROOT) {
  console.log(`🔧 ${redact(cmd)}`);
  execSync(cmd, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
}

function copyRecursive(src, dest) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const name of fs.readdirSync(src)) {
      if (name === "node_modules" || name === "dist") continue;
      copyRecursive(path.join(src, name), path.join(dest, name));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function emptyDirExceptGit(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (name === ".git") continue;
    fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  }
}

function cloneOrUpdateMirror() {
  if (!fs.existsSync(SYNC_DIR)) {
    run(`git clone ${REPO_URL} "${SYNC_DIR}"`);
    return;
  }
  if (!fs.existsSync(path.join(SYNC_DIR, ".git"))) {
    fs.rmSync(SYNC_DIR, { recursive: true, force: true });
    run(`git clone ${REPO_URL} "${SYNC_DIR}"`);
    return;
  }
  run(`git remote set-url origin ${REPO_URL}`, SYNC_DIR);
  run("git fetch origin main", SYNC_DIR);
  run("git checkout main", SYNC_DIR);
  run("git pull origin main --rebase", SYNC_DIR);
}

function main() {
  console.log(`📦 Sync info portals → ${REPO_OWNER}/${REPO_NAME}`);
  console.log(`   Token: ${tokenInfo.source}\n`);

  execSync("node scripts/utils/sync-info-static.js", { cwd: ROOT, stdio: "inherit" });

  cloneOrUpdateMirror();
  emptyDirExceptGit(SYNC_DIR);

  for (const rel of COPY_PATHS) {
    const src = path.join(ROOT, rel);
    if (!fs.existsSync(src)) {
      console.warn(`⚠️  Skip missing: ${rel}`);
      continue;
    }
    copyRecursive(src, path.join(SYNC_DIR, rel));
  }

  fs.writeFileSync(
    path.join(SYNC_DIR, "README.md"),
    `# eazpire-info\n\nMirror of Info Portals (Universe + Roadmap) from [eazpire/eazpire](https://github.com/eazpire/eazpire).\n\nLive:\n- https://universe.eazpire.com\n- https://roadmap.eazpire.com\n\nDeploy: \`npm run deploy:info\` (\`wrangler-info.toml\`)\n\nDocs: \`docs/deployment/info-portals.md\`\n`
  );

  fs.writeFileSync(
    path.join(SYNC_DIR, "package.json"),
    JSON.stringify(
      {
        name: "eazpire-info",
        private: true,
        scripts: {
          "info:sync-static": "node scripts/utils/sync-info-static.js",
          "deploy:info": "npm run info:sync-static && npx wrangler deploy -c wrangler-info.toml",
          "dev:info": "npm run info:sync-static && npx wrangler dev -c wrangler-info.toml",
        },
      },
      null,
      2
    ) + "\n"
  );

  run('git config user.name "eazpire-bot"', SYNC_DIR);
  run('git config user.email "actions@github.com"', SYNC_DIR);
  run("git add -A", SYNC_DIR);

  let status = "";
  try {
    status = execSync("git status --porcelain", { cwd: SYNC_DIR, encoding: "utf-8" });
  } catch (_) {}

  if (!status.trim()) {
    console.log("ℹ️  No changes to sync.");
    return;
  }

  run(`git commit -m "Sync info portals from eazpire ${new Date().toISOString().slice(0, 19)}"`, SYNC_DIR);
  run("git push origin main", SYNC_DIR);
  console.log(`\n✅ Synced to ${REPO_OWNER}/${REPO_NAME}`);
}

main();
