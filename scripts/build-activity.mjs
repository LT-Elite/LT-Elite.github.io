#!/usr/bin/env node
// Collecte l'activité des dépôts LT-Elite et écrit data/activity.json (données publiques uniquement).
// Usage : GH_TOKEN=<jeton lecture seule> node scripts/build-activity.mjs
// Ne publie jamais de nom de dépôt privé : seulement le nom public défini dans data/projects.json.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { hero, projects as projectsSvg, stack, spotlight, pillars, team as teamSvg } from "./readme-svg.mjs";

const ORG = process.env.ORG || "LT-Elite";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
const DAYS = 182; // ~26 semaines pour la carte d'activité
if (!TOKEN) { console.error("GH_TOKEN manquant"); process.exit(1); }

const conf = JSON.parse(await readFile(new URL("../data/projects.json", import.meta.url), "utf8"));
const cfg = conf.projects;
const SHOWCASE = conf.showcaseTopic || "lt-showcase";
// Les messages publics passent par ce filtre : rien de sensible ne doit sortir.
const SENSITIVE = /(s[ée]cu|security|vuln|faille|xss|csrf|ssrf|idor|injection|cve-|exploit|bypass|token|secret|password|passwd|mot de passe|mdp|credential|cl[ée] api|api key|privil|root|sudo|firewall|pare-feu|ufw|iptables|fail2ban|audit|leak|fuite|ban |backdoor|cve)/i;
function sanitize(msg) {
  let m = (msg || "").split("\n")[0].trim();
  if (!m) return null;
  if (SENSITIVE.test(m)) return "Correctif de sécurité";
  if (/^(ops|ci|build|deploy|infra|chore\((deploy|ops|ci|infra)\))\b/i.test(m) || /\b(prod|staging|deploy|runner|backup|migration|switch-)/i.test(m))
    return "Maintenance de l'infrastructure";
  if (/^merge (branch|pull request)/i.test(m)) return "Fusion d'une branche de travail";
  m = m.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "•••")              // IP
       .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "•••")                  // emails
       .replace(/https?:\/\/\S+/g, "•••")                            // URL
       .replace(/\b[a-f0-9]{24,}\b/gi, "•••")                         // hash/jetons longs
       .replace(/\S+\.(sh|env|sql|conf|service|pem|key|ya?ml|json)\b/gi, "•••")  // fichiers techniques
       .replace(/\b(mini[ -]?pc|minipc|larkbox|r630|ct\d{3}|vm\d{3}|lbm-pc|pc-kappa)[\w-]*/gi, "•••")  // machines
       .replace(/\s+/g, " ");
  return m.length > 110 ? m.slice(0, 107) + "…" : m;
}
const pretty = (n) => n.replace(/[-_.]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();
const since = new Date(Date.now() - DAYS * 864e5);
since.setUTCHours(0, 0, 0, 0);

async function gh(path) {
  const out = [];
  let url = `https://api.github.com${path}${path.includes("?") ? "&" : "?"}per_page=100`;
  while (url) {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" } });
    if (r.status === 409) return out; // dépôt vide
    if (!r.ok) throw new Error(`${r.status} ${path}`);
    const body = await r.json();
    out.push(...(Array.isArray(body) ? body : [body]));
    const next = (r.headers.get("link") || "").match(/<([^>]+)>;\s*rel="next"/);
    url = next ? next[1] : null;
    if (out.length >= 2000) break;
  }
  return out;
}

const repos = (await gh(`/orgs/${ORG}/repos?type=all`)).filter((r) => !r.archived && !r.fork);
const dayCount = new Map();
const byProject = new Map();
const recent = [];
const authors = new Set();
const byAuthor = new Map(); // commits des 90 derniers jours par membre
const members = {}; // par membre : commits par projet public (total et 12 semaines), pour les profils

for (const repo of repos) {
  let meta = cfg[repo.name];
  if (meta?.hidden) continue;                                   // exclu totalement
  // nouveau dépôt : affiché tout seul avec sa description GitHub, messages de commit privés (hidden=true pour l'exclure)
  meta ||= { label: pretty(repo.name), category: "Projet", url: repo.homepage || null, description: repo.description || "Projet en cours.", showMessages: false };
  let commits = [];
  try {
    commits = await gh(`/repos/${ORG}/${repo.name}/commits?sha=${encodeURIComponent(repo.default_branch)}&since=${since.toISOString()}`);
  } catch (e) { console.warn(`ignoré ${repo.name}: ${e.message}`); continue; }

  const p = byProject.get(meta.label) || { label: meta.label, category: meta.category, url: meta.url, description: meta.description || "", commits: 0, lastCommit: null, languages: new Set() };
  if (repo.language) p.languages.add(repo.language);
  for (const c of commits) {
    const date = c.commit?.author?.date || c.commit?.committer?.date;
    if (!date) continue;
    const day = date.slice(0, 10);
    dayCount.set(day, (dayCount.get(day) || 0) + 1);
    p.commits++;
    const wk = Math.floor((Date.now() - new Date(date)) / (7 * 864e5));
    if (wk < 12) { p.weeks ||= Array(12).fill(0); p.weeks[11 - wk]++; }
    if (!p.lastCommit || date > p.lastCommit) p.lastCommit = date;
    const login = c.author?.type === "Bot" ? null : c.author?.login || null;
    if (login) {
      authors.add(login);
      const mine = ((members[login] ||= {})[meta.label] ||= { commits: 0, weeks: Array(12).fill(0), last: null });
      mine.commits++;
      if (wk < 12) mine.weeks[11 - wk]++;
      if (!mine.last || date > mine.last) mine.last = date;
      if (wk < 13) { const a = byAuthor.get(login) || { commits: 0, last: null }; a.commits++; if (!a.last || date > a.last) a.last = date; byAuthor.set(login, a); }
    }
    recent.push({
      project: meta.label,
      category: meta.category,
      date,
      author: login,
      avatar: c.author?.avatar_url ? `${c.author.avatar_url}&s=64` : null,
      message: meta.showMessages ? sanitize(c.commit.message) : null,
    });
  }
  byProject.set(meta.label, p);
}

const days = [];
for (let t = since.getTime(); t <= Date.now(); t += 864e5) {
  const d = new Date(t).toISOString().slice(0, 10);
  days.push({ date: d, count: dayCount.get(d) || 0 });
}
recent.sort((a, b) => (a.date < b.date ? 1 : -1));
// classés par activité récente (12 semaines), puis par total sur 6 mois
const recentSum = (p) => (p.weeks || []).reduce((s, n) => s + n, 0);
const projects = [...byProject.values()]
  .map((p) => ({ ...p, languages: [...p.languages], recent: recentSum(p) }))
  .sort((a, b) => b.recent - a.recent || b.commits - a.commits);

// Équipe : membres de l'organisation (sinon les auteurs des commits), avatars à jour à chaque passage
// membres visibles avec le jeton (souvent seulement les publics) + tous les auteurs de commits
const TEAM = conf.team || {};
let logins = [...authors];
try { logins = [...new Set([...(await gh(`/orgs/${ORG}/members`)).filter((m) => m.type !== "Bot").map((m) => m.login), ...authors])]; }
catch (e) { console.warn(`membres indisponibles (${e.message}) : auteurs des commits seulement`); }
// jamais d'IA ni de bot dans l'équipe : détection sur le compte et sur le nom affiché
const AI = /\[bot\]|\b(claude|codex|copilot|chatgpt|gpt|openai|anthropic|cursor|devin|gemini|dependabot|renovate|github-actions)\b|bot$/i;
logins = [...new Set([...logins, ...(TEAM.include || [])])].filter((l) => !(TEAM.exclude || []).includes(l) && !AI.test(l));
const team = [];
for (const login of logins) {
  const [u] = await gh(`/users/${login}`).catch(() => [{}]);
  let avatar = null;
  try {
    const r = await fetch(`https://avatars.githubusercontent.com/u/${u.id}?s=160`);
    if (r.ok) avatar = `data:${r.headers.get("content-type") || "image/png"};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
  } catch {}
  if (u.type === "Bot" || AI.test(u.name || "")) continue;
  const a = byAuthor.get(login) || { commits: 0, last: null };
  team.push({ login, name: u.name || login, avatar, url: u.html_url || `https://github.com/${login}`, commits90: a.commits, last: a.last });
}
team.sort((a, b) => b.commits90 - a.commits90 || a.login.localeCompare(b.login));

const out = {
  generatedAt: new Date().toISOString(),
  windowDays: DAYS,
  totals: {
    commits: days.reduce((s, d) => s + d.count, 0),
    activeDays: days.filter((d) => d.count > 0).length,
    projects: projects.filter((p) => p.commits > 0).length,
    contributors: authors.size,
    last30: days.slice(-30).reduce((s, d) => s + d.count, 0),
    streak: (() => { let n = 0, i = days.length - 1; if (i >= 0 && days[i].count === 0) i--; for (; i >= 0 && days[i].count > 0; i--) n++; return n; })(),
  },
  days,
  projects,
  recent: recent.slice(0, 40),
  team: team.map(({ avatar, ...m }) => m),
  members,
};
await writeFile(new URL("../data/activity.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
// ---------- carte SVG pour le README de l'organisation ----------
function card(o) {
  const x = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
  const nf = (n) => n.toLocaleString("fr-FR").replace(/ | /g, " ");
  const ago = (iso) => {
    const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000));
    if (m < 60) return `il y a ${m} min`;
    const h = Math.round(m / 60); if (h < 24) return `il y a ${h} h`;
    const d = Math.round(h / 24); return `il y a ${d} j`;
  };
  const W = 880, H = 340, F = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
  // carte de contributions : 26 colonnes x 7 lignes, semaines commençant le lundi
  const days = o.days.slice(-182);
  const pad = (new Date(days[0].date + "T00:00:00Z").getUTCDay() + 6) % 7;
  const max = Math.max(1, ...days.map((d) => d.count));
  const col = (c) => (c === 0 ? "#141C2E" : c < max * 0.15 ? "#173058" : c < max * 0.4 ? "#1E4C99" : c < max * 0.75 ? "#2F6FE6" : "#60A5FA");
  const S = 13, G = 3, X0 = 32, Y0 = 150;
  let cells = "";
  days.forEach((d, i) => {
    const k = i + pad, cx = X0 + Math.floor(k / 7) * (S + G), cy = Y0 + (k % 7) * (S + G);
    cells += `<rect x="${cx}" y="${cy}" width="${S}" height="${S}" rx="3" fill="${col(d.count)}"><title>${d.count} commits · ${d.date}</title></rect>`;
  });
  const stat = (lx, n, l) => `<text x="${lx}" y="104" font-size="30" font-weight="800" fill="#F1F5FB" letter-spacing="-1">${nf(n)}</text><text x="${lx}" y="126" font-size="12.5" fill="#8C9BB4">${x(l)}</text>`;
  // fil : photo et nom de l'auteur (membre humain seulement), projet, ancienneté ; message seulement s'il est public
  const feed = o.recent.slice(0, 6).map((c, i) => {
    const y = 74 + i * 42, who = people.get(c.author);
    const msg = c.message || `Nouveau commit sur ${c.project}`;
    const short = msg.length > 44 ? msg.slice(0, 43) + "…" : msg;
    const pic = who?.avatar
      ? `<clipPath id="fa${i}"><circle cx="520" cy="${y + 10}" r="13"/></clipPath><image href="${who.avatar}" x="507" y="${y - 3}" width="26" height="26" clip-path="url(#fa${i})"/><circle cx="520" cy="${y + 10}" r="13" fill="none" stroke="${i === 0 ? "#22C55E" : "#2F6FE6"}" stroke-width="1.5"/>`
      : `<circle cx="520" cy="${y + 10}" r="13" fill="#141C2E" stroke="#2F6FE6" stroke-width="1.5"/><text x="520" y="${y + 14}" text-anchor="middle" font-size="10" font-weight="800" fill="#93C5FD">LT</text>`;
    return `${pic}
      <text x="542" y="${y + 7}" font-size="13.5" fill="#E8EEF8">${x(short)}</text>
      <text x="542" y="${y + 25}" font-size="11.5" fill="#5D6B83">${who ? `<tspan fill="#E8EEF8">${x(who.name)}</tspan>  ·  ` : ""}<tspan fill="#93C5FD">${x(c.project)}</tspan>  ·  ${x(ago(c.date))}</text>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0E1A33"/><stop offset=".55" stop-color="#080E1B"/><stop offset="1" stop-color="#05080F"/></linearGradient>
    <radialGradient id="glow" cx="0" cy="0" r="1" gradientTransform="translate(120 40) scale(420 260)"><stop offset="0" stop-color="#3B82F6" stop-opacity=".28"/><stop offset="1" stop-color="#3B82F6" stop-opacity="0"/></radialGradient>
    <linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#93C5FD"/><stop offset=".5" stop-color="#3B82F6"/><stop offset="1" stop-color="#22D3EE"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="18" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" rx="18" fill="url(#glow)"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="17.5" fill="none" stroke="#FFFFFF" stroke-opacity=".09"/>
  <circle cx="40" cy="38" r="5" fill="#22C55E"/>
  <text x="54" y="43" font-size="14" font-weight="700" fill="#F1F5FB">Activité</text>
  <text x="118" y="43" font-size="12.5" fill="#5D6B83">en direct · ${x(new Date(o.generatedAt).toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "short", timeStyle: "short" }))}</text>
  ${stat(32, o.totals.commits, "commits · 6 mois")}${stat(180, o.totals.last30, "commits · 30 jours")}${stat(330, o.totals.activeDays, "jours actifs")}
  ${cells}
  <text x="32" y="${Y0 + 7 * (S + G) + 22}" font-size="11.5" fill="#5D6B83">26 dernières semaines${o.totals.streak > 1 ? `  ·  <tspan fill="#4ADE80">🔥 ${o.totals.streak} jours d'affilée</tspan>` : ""}</text>
  <line x1="484" y1="32" x2="484" y2="${H - 32}" stroke="#FFFFFF" stroke-opacity=".08"/>
  <text x="508" y="43" font-size="14" font-weight="700" fill="#F1F5FB">Derniers commits</text>
  ${feed}
</svg>
`;
}
const people = new Map(team.map((m) => [m.login, m]));
const R = new URL("../assets/readme/", import.meta.url);
await mkdir(R, { recursive: true });
const markB64 = (await readFile(new URL("../assets/mark-240.png", import.meta.url))).toString("base64");
await writeFile(new URL("activity.svg", R), card(out));
await writeFile(new URL("../assets/activity.svg", import.meta.url), card(out));
await writeFile(new URL("hero.svg", R), hero(markB64, out.totals));
await writeFile(new URL("projects.svg", R), projectsSvg(out.projects.slice(0, 6)));
await writeFile(new URL("team.svg", R), teamSvg(team));
const stackItems = JSON.parse(await readFile(new URL("../data/stack.json", import.meta.url), "utf8")).items;
await writeFile(new URL("stack.svg", R), stack(stackItems));
await writeFile(new URL("techconfort.svg", R), spotlight());
await writeFile(new URL("pillars.svg", R), pillars());
console.log(`activity.json : ${out.totals.commits} commits, ${out.totals.projects} projets, ${out.totals.contributors} contributeurs`);
