#!/usr/bin/env node
// Collecte l'activité des dépôts LT-Elite et écrit data/activity.json (données publiques uniquement).
// Usage : GH_TOKEN=<jeton lecture seule> node scripts/build-activity.mjs
// Ne publie jamais de nom de dépôt privé : seulement le nom public défini dans data/projects.json.
import { readFile, writeFile } from "node:fs/promises";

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
       .replace(/\b(minipc|larkbox|r630|ct\d{3}|vm\d{3}|lbm-pc|pc-kappa)[\w-]*/gi, "•••")  // machines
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

for (const repo of repos) {
  let meta = cfg[repo.name];
  if (meta?.hidden) continue;                                   // exclu totalement
  if (!meta && (repo.topics || []).includes(SHOWCASE)) {        // nouveau dépôt rendu public par topic
    meta = { label: pretty(repo.name), category: "Projet", url: repo.homepage || null, description: repo.description || "", showMessages: false };
  }
  meta ||= { label: "Projets internes", category: "Interne", url: null, description: "Outils et projets en cours, non publics.", showMessages: false };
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
    if (!p.lastCommit || date > p.lastCommit) p.lastCommit = date;
    const login = c.author?.login || null;
    if (login) authors.add(login);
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
const projects = [...byProject.values()]
  .map((p) => ({ ...p, languages: [...p.languages] }))
  .sort((a, b) => b.commits - a.commits);

const out = {
  generatedAt: new Date().toISOString(),
  windowDays: DAYS,
  totals: {
    commits: days.reduce((s, d) => s + d.count, 0),
    activeDays: days.filter((d) => d.count > 0).length,
    projects: projects.filter((p) => p.commits > 0).length,
    contributors: authors.size,
    last30: days.slice(-30).reduce((s, d) => s + d.count, 0),
  },
  days,
  projects,
  recent: recent.slice(0, 40),
};
await writeFile(new URL("../data/activity.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`activity.json : ${out.totals.commits} commits, ${out.totals.projects} projets, ${out.totals.contributors} contributeurs`);
