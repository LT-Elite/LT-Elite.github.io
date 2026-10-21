// Visuels SVG du README de l'organisation (en-tête animé, projets, stack).
// Ils sont générés à chaque actualisation, publiés avec le site, et le README les affiche par URL.
const F = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
const nf = (n) => n.toLocaleString("fr-FR").replace(/ | /g, " ");
const ago = (iso) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000));
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60); if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24); return d < 60 ? `il y a ${d} j` : `il y a ${Math.round(d / 30)} mois`;
};
const DEFS = `
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0E1A33"/><stop offset=".55" stop-color="#080E1B"/><stop offset="1" stop-color="#05080F"/></linearGradient>
  <linearGradient id="tx" x1="0" x2="1"><stop offset="0" stop-color="#93C5FD"/><stop offset=".5" stop-color="#3B82F6"/><stop offset="1" stop-color="#22D3EE"/></linearGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#FFFFFF" stroke-opacity=".045"/></pattern>`;

// Coupe un texte en lignes d'environ n caractères.
function wrap(t, n, max = 2) {
  const words = String(t || "").split(/\s+/), lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > n) { lines.push(cur.trim()); cur = w; } else cur += " " + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  if (lines.length > max) { lines.length = max; lines[max - 1] = lines[max - 1].replace(/\s*\S*$/, "") + "…"; }
  return lines;
}

export function hero(markPngB64, totals) {
  const W = 880, H = 300;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">
<defs>${DEFS}
  <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3B82F6" stop-opacity=".55"/><stop offset="1" stop-color="#3B82F6" stop-opacity="0"/></radialGradient>
  <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#60A5FA" stop-opacity="0"/><stop offset=".5" stop-color="#60A5FA" stop-opacity=".22"/><stop offset="1" stop-color="#60A5FA" stop-opacity="0"/></linearGradient>
  <clipPath id="c"><rect width="${W}" height="${H}" rx="22"/></clipPath>
  <style>
    .beam{animation:sweep 7s ease-in-out infinite}
    @keyframes sweep{0%{transform:translateX(-520px) skewX(-28deg)}55%,100%{transform:translateX(1100px) skewX(-28deg)}}
    .halo{animation:breathe 5s ease-in-out infinite;transform-origin:190px 150px}
    @keyframes breathe{50%{opacity:.55;transform:scale(1.12)}}
    .mark{animation:float 6s ease-in-out infinite}
    @keyframes float{50%{transform:translateY(-6px)}}
    .live{animation:pulse 2s ease-out infinite;transform-origin:422px 226px}
    @keyframes pulse{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(2.6)}}
    .caret{animation:blink 1.1s steps(1) infinite}
    @keyframes blink{50%{opacity:0}}
    .in{animation:rise .9s cubic-bezier(.2,.8,.2,1) both}
    .d1{animation-delay:.15s}.d2{animation-delay:.35s}.d3{animation-delay:.55s}
    @keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}}
  </style>
</defs>
<g clip-path="url(#c)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect class="beam" x="0" y="-60" width="220" height="${H + 120}" fill="url(#beam)"/>
  <circle class="halo" cx="190" cy="150" r="150" fill="url(#halo)"/>
  <g class="mark"><image href="data:image/png;base64,${markPngB64}" x="100" y="58" height="184" width="${Math.round(184 * 1.05)}" preserveAspectRatio="xMidYMid meet"/></g>
  <line x1="372" y1="70" x2="372" y2="230" stroke="#FFFFFF" stroke-opacity=".1"/>
  <text class="in" x="410" y="132" font-size="58" font-weight="800" fill="#F5F8FD" letter-spacing="-2">Build. Host.</text>
  <text class="in d1" x="410" y="194" font-size="58" font-weight="800" fill="url(#tx)" letter-spacing="-2">Automate.<tspan class="caret" fill="#60A5FA" font-weight="300">|</tspan></text>
  <g class="in d2">
    <circle class="live" cx="422" cy="226" r="5" fill="#22C55E"/><circle cx="422" cy="226" r="5" fill="#22C55E"/>
    <text x="436" y="231" font-size="14" fill="#8C9BB4"><tspan font-weight="700" fill="#E8EEF8">LT</tspan>   ·   <tspan fill="#E8EEF8" font-weight="600">${nf(totals.last30)}</tspan> commits ces 30 derniers jours</text>
  </g>
  <text class="in d3" x="414" y="258" font-size="13" fill="#5D6B83">Sites e-commerce  ·  Bots Discord  ·  Infrastructure auto-hébergée</text>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="#FFFFFF" stroke-opacity=".09"/>
</svg>
`;
}

export function projects(list) {
  const items = list.filter((p) => p.label !== "Projets internes");
  const W = 880, GAP = 16, CW = (W - GAP) / 2, CH = 178, cols = 2;
  const withCta = items.length % 2 === 1;
  const n = items.length + (withCta ? 1 : 0);
  const rows = Math.ceil(n / cols), H = rows * CH + (rows - 1) * GAP;
  const cards = items.map((p, i) => {
    const x = (i % cols) * (CW + GAP), y = Math.floor(i / cols) * (CH + GAP);
    const weeks = p.weeks || Array(12).fill(0), mx = Math.max(1, ...weeks);
    const pts = weeks.map((v, k) => `${x + 262 + k * 12.5},${y + 150 - (v / mx) * 34}`).join(" ");
    const desc = wrap(p.description, 52, 2).map((l, k) => `<text x="${x + 24}" y="${y + 104 + k * 19}" font-size="13" fill="#8C9BB4">${esc(l)}</text>`).join("");
    const active = p.commits > 0;
    const status = active ? `<tspan fill="#E8EEF8" font-weight="700">${nf(p.commits)}</tspan> commits · ${esc(ago(p.lastCommit))}` : `<tspan fill="#4ADE80">●</tspan> En production · stable`;
    const tw = Math.max(64, esc(p.category).length * 7.2 + 22);
    return `<g>
      <rect x="${x + .5}" y="${y + .5}" width="${CW - 1}" height="${CH - 1}" rx="16" fill="url(#card)" stroke="#FFFFFF" stroke-opacity=".09"/>
      <rect x="${x + 24}" y="${y + 22}" width="${tw}" height="24" rx="12" fill="#3B82F6" fill-opacity=".14" stroke="#60A5FA" stroke-opacity=".25"/>
      <text x="${x + 24 + tw / 2}" y="${y + 38}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#93C5FD">${esc(p.category)}</text>
      ${p.url ? `<text x="${x + CW - 24}" y="${y + 39}" text-anchor="end" font-size="12" font-weight="600" fill="#60A5FA">${esc(p.url.replace(/^https?:\/\//, "").replace(/\/$/, ""))} ↗</text>` : ""}
      <text x="${x + 24}" y="${y + 80}" font-size="21" font-weight="700" fill="#F5F8FD" letter-spacing="-.4">${esc(p.label)}</text>
      ${desc}
      <line x1="${x + 24}" y1="${y + 134}" x2="${x + 236}" y2="${y + 134}" stroke="#FFFFFF" stroke-opacity=".07"/>
      <text x="${x + 24}" y="${y + 158}" font-size="12.5" fill="#8C9BB4">${status}</text>
      ${active ? `<polyline points="${pts}" fill="none" stroke="url(#tx)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <polygon points="${x + 262},${y + 150} ${pts} ${x + 262 + 11 * 12.5},${y + 150}" fill="#3B82F6" fill-opacity=".12"/>
      <text x="${x + CW - 24}" y="${y + 166}" text-anchor="end" font-size="10.5" fill="#5D6B83">12 semaines</text>` : ""}
    </g>`;
  }).join("") + (withCta ? (() => {
    const i = items.length, x = (i % cols) * (CW + GAP), y = Math.floor(i / cols) * (CH + GAP);
    return `<g>
      <rect x="${x + .5}" y="${y + .5}" width="${CW - 1}" height="${CH - 1}" rx="16" fill="url(#cta)" stroke="url(#tx)" stroke-opacity=".7"/>
      <text x="${x + 24}" y="${y + 52}" font-size="12" font-weight="700" fill="#60A5FA" letter-spacing="2">UN PROJET ?</text>
      <text x="${x + 24}" y="${y + 88}" font-size="21" font-weight="700" fill="#F5F8FD" letter-spacing="-.4">On le construit, on l'héberge,</text>
      <text x="${x + 24}" y="${y + 116}" font-size="21" font-weight="700" fill="url(#tx)" letter-spacing="-.4">on l'automatise.</text>
      <text x="${x + 24}" y="${y + 154}" font-size="13" font-weight="600" fill="#E8EEF8">tech-confort.store ↗</text>
    </g>`;
  })() : "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">
<defs>${DEFS}<linearGradient id="cta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B3576"/><stop offset=".6" stop-color="#0F1A38"/><stop offset="1" stop-color="#0A1020"/></linearGradient><linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111B30"/><stop offset="1" stop-color="#090F1C"/></linearGradient></defs>
${cards}
</svg>
`;
}

export function stack() {
  const items = [["TypeScript", "#3178C6"], ["Node.js", "#5FA04E"], ["Next.js", "#E8EEF8"], ["React", "#61DAFB"], ["Go", "#00ADD8"], ["MariaDB", "#C49A6C"], ["Redis", "#FF4438"], ["Docker", "#2496ED"], ["nginx", "#009639"], ["Proxmox", "#E57000"], ["Cloudflare", "#F38020"], ["GitHub Actions", "#2088FF"], ["Stripe", "#635BFF"], ["Discord API", "#5865F2"], ["Playwright", "#2EAD33"], ["Linux", "#FCC624"]];
  const W = 880; let x = 0, y = 0, out = "";
  for (const [n, c] of items) {
    const w = Math.round(n.length * 7.15 + 44);
    if (x + w > W) { x = 0; y += 52; }
    out += `<rect x="${x + .5}" y="${y + .5}" width="${w - 1}" height="40" rx="12" fill="#0E1626" stroke="#FFFFFF" stroke-opacity=".09"/>
      <circle cx="${x + 20}" cy="${y + 20.5}" r="4.5" fill="${c}"/><text x="${x + 33}" y="${y + 25.5}" font-size="13.5" font-weight="500" fill="#E8EEF8">${esc(n)}</text>`;
    x += w + 10;
  }
  const H = y + 41;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">${out}</svg>\n`;
}
