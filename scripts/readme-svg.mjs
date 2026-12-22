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
    <text x="436" y="231" font-size="14" fill="#8C9BB4"><tspan fill="#E8EEF8" font-weight="600">${nf(totals.last30)}</tspan> commits ces 30 derniers jours</text>
  </g>
  <text class="in d3" x="414" y="258" font-size="13" fill="#5D6B83">Maintenance informatique  ·  Sites web  ·  Bots  ·  Vidéo IA  ·  Infrastructure</text>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="#FFFFFF" stroke-opacity=".09"/>
</svg>
`;
}

export function projects(list) {
  const items = list;
  const W = 880, GAP = 16, CW = (W - GAP) / 2, CH = 178, cols = 2;
  const withCta = items.length % 2 === 1;
  const n = items.length + (withCta ? 1 : 0);
  const rows = Math.ceil(n / cols), H = rows * CH + (rows - 1) * GAP;
  const cards = items.map((p, i) => {
    const x = (i % cols) * (CW + GAP), y = Math.floor(i / cols) * (CH + GAP);
    const weeks = p.weeks || Array(12).fill(0), mx = Math.max(1, ...weeks);
    const pts = weeks.map((v, k) => `${x + 262 + k * 12.5},${y + 157 - (v / mx) * 20}`).join(" ");
    const desc = wrap(p.description, 60, 2).map((l, k) => `<text x="${x + 24}" y="${y + 104 + k * 19}" font-size="13" fill="#8C9BB4">${esc(l)}</text>`).join("");
    const status = p.recent > 0 ? `<tspan fill="#E8EEF8" font-weight="700">${nf(p.recent)}</tspan> commits en 12 sem. · ${esc(ago(p.lastCommit))}` : `<tspan fill="#4ADE80">●</tspan> En production · stable`;
    const tw = Math.max(64, esc(p.category).length * 7.2 + 22);
    const LC = { TypeScript: "#3178C6", JavaScript: "#F1E05A", Go: "#00ADD8", Python: "#3572A5", HTML: "#E34C26", CSS: "#663399", Shell: "#89E051", Kotlin: "#A97BFF", Java: "#B07219" };
    const lang = (p.languages || []).find((l) => LC[l]) || (p.languages || [])[0];
    const langSvg = lang ? `<circle cx="${x + 24 + tw + 16}" cy="${y + 34}" r="4.5" fill="${LC[lang] || "#8C9BB4"}"/><text x="${x + 24 + tw + 26}" y="${y + 38.5}" font-size="12" fill="#AEBBD3">${esc(lang)}</text>` : "";
    return `<g>
      <rect x="${x + .5}" y="${y + .5}" width="${CW - 1}" height="${CH - 1}" rx="16" fill="url(#card)" stroke="#FFFFFF" stroke-opacity=".09"/>
      <rect x="${x + 24}" y="${y + 22}" width="${tw}" height="24" rx="12" fill="#3B82F6" fill-opacity=".14" stroke="#60A5FA" stroke-opacity=".25"/>
      <text x="${x + 24 + tw / 2}" y="${y + 38}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#93C5FD">${esc(p.category)}</text>
      ${langSvg}
      ${p.url ? `<text x="${x + CW - 24}" y="${y + 39}" text-anchor="end" font-size="12" font-weight="600" fill="#60A5FA">${esc(p.url.replace(/^https?:\/\//, "").replace(/\/$/, ""))} ↗</text>` : ""}
      <text x="${x + 24}" y="${y + 80}" font-size="21" font-weight="700" fill="#F5F8FD" letter-spacing="-.4">${esc(p.label)}</text>
      ${desc}
      <line x1="${x + 24}" y1="${y + 134}" x2="${x + 236}" y2="${y + 134}" stroke="#FFFFFF" stroke-opacity=".07"/>
      <text x="${x + 24}" y="${y + 158}" font-size="12.5" fill="#8C9BB4">${status}</text>
      ${p.recent > 0 ? `<polyline points="${pts}" fill="none" stroke="url(#tx)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <polygon points="${x + 262},${y + 157} ${pts} ${x + 262 + 11 * 12.5},${y + 157}" fill="#3B82F6" fill-opacity=".12"/>
      <text x="${x + CW - 24}" y="${y + 131}" text-anchor="end" font-size="10.5" fill="#5D6B83">12 semaines</text>` : ""}
    </g>`;
  }).join("") + (withCta ? (() => {
    const i = items.length, x = (i % cols) * (CW + GAP), y = Math.floor(i / cols) * (CH + GAP);
    return `<g>
      <rect x="${x + .5}" y="${y + .5}" width="${CW - 1}" height="${CH - 1}" rx="16" fill="url(#cta)" stroke="url(#tx)" stroke-opacity=".7"/>
      <text x="${x + 24}" y="${y + 52}" font-size="12" font-weight="700" fill="#60A5FA" letter-spacing="2">UN PROJET ?</text>
      <text x="${x + 24}" y="${y + 88}" font-size="21" font-weight="700" fill="#F5F8FD" letter-spacing="-.4">On le construit, on l'héberge,</text>
      <text x="${x + 24}" y="${y + 116}" font-size="21" font-weight="700" fill="url(#tx)" letter-spacing="-.4">on l'automatise.</text>
      <text x="${x + 24}" y="${y + 154}" font-size="13" font-weight="600" fill="#E8EEF8">tech-confort.site ↗</text>
    </g>`;
  })() : "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">
<defs>${DEFS}<linearGradient id="cta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B3576"/><stop offset=".6" stop-color="#0F1A38"/><stop offset="1" stop-color="#0A1020"/></linearGradient><linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111B30"/><stop offset="1" stop-color="#090F1C"/></linearGradient></defs>
${cards}
</svg>
`;
}

// Stack : logos Simple Icons (data/stack.json) dans la couleur de la marque, éclaircie si trop sombre pour le fond.
export function stack(items) {
  const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const W = 880, PAD = 24, IW = W - 2 * PAD, RH = 46, GAP = 10, rows = [[]]; let used = 0;
  for (const it of items) {                     // répartit en lignes, puis centre chaque ligne
    const w = Math.round(it.name.length * 7.3 + 58);
    if (used + w > IW) { rows.push([]); used = 0; }
    rows.at(-1).push({ ...it, w }); used += w + GAP;
  }
  let out = "";
  rows.forEach((row, r) => {
    let x = (W - row.reduce((s, it) => s + it.w + GAP, -GAP)) / 2; const y = PAD + r * (RH + GAP);
    for (const it of row) {
    const c = lum(it.hex) < 0.28 ? "#E8EEF8" : it.hex, w = it.w;
    const icon = it.path
      ? `<svg x="${x + 14}" y="${y + 13}" width="20" height="20" viewBox="0 0 24 24"><path fill="${c}" d="${it.path}"/></svg>`
      : `<circle cx="${x + 24}" cy="${y + 23}" r="6" fill="${c}"/>`;
    out += `<g><title>${esc(it.name)}</title><rect x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${RH - 1}" rx="13" fill="${c}" fill-opacity=".07" stroke="${c}" stroke-opacity=".28"/>
      ${icon}<text x="${x + 44}" y="${y + 28.5}" font-size="14" font-weight="600" fill="#E8EEF8">${esc(it.name)}</text></g>`;
    x += w + GAP;
    }
  });
  const H = rows.length * (RH + GAP) - GAP + 2 * PAD;
  // fond sombre comme les autres cartes : lisible aussi avec le thème clair de GitHub
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}"><defs>${DEFS}</defs>
<rect width="${W}" height="${H}" rx="18" fill="url(#bg)"/><rect width="${W}" height="${H}" rx="18" fill="url(#grid)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="17.5" fill="none" stroke="#FFFFFF" stroke-opacity=".09"/>${out}</svg>\n`;
}

// Carte vitrine de l'entreprise Tech Confort.
export function spotlight() {
  const W = 880, H = 210;
  const chips = ["Maintenance", "Dépannage", "Installation", "Sites web", "Hébergement"];
  let cx = 40, chipSvg = "";
  for (const c of chips) {
    const w = Math.round(c.length * 7.4 + 30);
    chipSvg += `<rect x="${cx + .5}" y="148.5" width="${w - 1}" height="31" rx="15.5" fill="#FFFFFF" fill-opacity=".05" stroke="#FFFFFF" stroke-opacity=".12"/>
      <text x="${cx + w / 2}" y="169" text-anchor="middle" font-size="13" font-weight="500" fill="#E8EEF8">${esc(c)}</text>`;
    cx += w + 8;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">
<defs>${DEFS}
  <linearGradient id="sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16295C"/><stop offset=".55" stop-color="#0C1630"/><stop offset="1" stop-color="#070C19"/></linearGradient>
  <radialGradient id="ic" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3B82F6" stop-opacity=".5"/><stop offset="1" stop-color="#3B82F6" stop-opacity="0"/></radialGradient>
  <clipPath id="sc"><rect width="${W}" height="${H}" rx="20"/></clipPath>
</defs>
<g clip-path="url(#sc)">
  <rect width="${W}" height="${H}" fill="url(#sp)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <circle cx="760" cy="96" r="120" fill="url(#ic)"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="url(#tx)" stroke-opacity=".55"/>
<text x="40" y="50" font-size="12" font-weight="700" fill="#60A5FA" letter-spacing="2.5">NOTRE ENTREPRISE</text>
<text x="40" y="94" font-size="38" font-weight="800" fill="#F5F8FD" letter-spacing="-1.2">Tech Confort</text>
<text x="40" y="124" font-size="16" fill="#AEBBD3">Maintenance informatique &amp; services numériques, de A à Z.</text>
${chipSvg}
<g transform="translate(712 48)">
  <rect width="96" height="96" rx="26" fill="#0B1220" fill-opacity=".7" stroke="#60A5FA" stroke-opacity=".35"/>
  <g fill="none" stroke="#93C5FD" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <rect x="22" y="24" width="52" height="36" rx="5"/><path d="M38 72h20M48 60v12"/>
    <path d="M37 42l7 7 14-14" stroke="#60A5FA"/>
  </g>
</g>
<text x="760" y="176" text-anchor="middle" font-size="13.5" font-weight="700" fill="url(#tx)">tech-confort.site ↗</text>
</svg>
`;
}

// Trois piliers : Build, Host, Automate.
export function pillars() {
  const W = 880, GAP = 16, CW = (W - 2 * GAP) / 3, H = 214;
  const items = [
    ["01", "Build", "Sites, boutiques, bots et vidéo par IA, en TypeScript, Go et Python. Tout est revu et testé.",
      '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>'],
    ["02", "Host", "Notre propre cloud : cluster Proxmox, services isolés, Cloudflare en façade et sauvegardes chaque nuit.",
      '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>'],
    ["03", "Automate", "CI/CD sur un runner dédié, surveillance continue, bascule automatique en maintenance et alertes en temps réel.",
      '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'],
  ];
  const cards = items.map(([n, t, d, icon], i) => {
    const x = i * (CW + GAP);
    const lines = wrap(d, 34, 4).map((l, k) => `<text x="${x + 26}" y="${y0 + 118 + k * 20}" font-size="13" fill="#8C9BB4">${esc(l)}</text>`).join("");
    return `<g>
      <rect x="${x + .5}" y=".5" width="${CW - 1}" height="${H - 1}" rx="16" fill="url(#pc)" stroke="#FFFFFF" stroke-opacity=".09"/>
      <rect x="${x + 26}" y="26" width="44" height="44" rx="12" fill="#3B82F6" fill-opacity=".14" stroke="#60A5FA" stroke-opacity=".3"/>
      <g transform="translate(${x + 36} 36)" fill="none" stroke="#93C5FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
      <text x="${x + CW - 26}" y="54" text-anchor="end" font-size="13" font-weight="700" fill="#FFFFFF" fill-opacity=".18" letter-spacing="1">${n}</text>
      <text x="${x + 26}" y="${y0 + 92}" font-size="21" font-weight="700" fill="#F5F8FD" letter-spacing="-.4">${esc(t)}</text>
      ${lines}
    </g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">
<defs>${DEFS}<linearGradient id="pc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111B30"/><stop offset="1" stop-color="#090F1C"/></linearGradient></defs>
${cards.join("")}
</svg>
`;
}
const y0 = 0;

// Équipe : une carte par membre, avatar intégré en base64 (GitHub ne charge pas les images externes d'un SVG).
export function team(list) {
  const W = 880, GAP = 12, n = Math.max(1, list.length), cols = Math.min(n, 5);
  const CW = (W - (cols - 1) * GAP) / cols, CH = 196, rows = Math.ceil(n / cols), H = rows * CH + (rows - 1) * GAP;
  const cards = list.map((m, i) => {
    const x = (i % cols) * (CW + GAP), y = Math.floor(i / cols) * (CH + GAP), cx = x + CW / 2;
    const name = m.name.length > 18 ? m.name.slice(0, 17) + "…" : m.name;
    const act = m.commits90 > 0 ? `<tspan fill="#E8EEF8" font-weight="700">${nf(m.commits90)}</tspan> commits · 90 j` : "Membre de l'équipe";
    return `<a href="${esc(m.url)}"><g>
      <rect x="${x + .5}" y="${y + .5}" width="${CW - 1}" height="${CH - 1}" rx="16" fill="url(#tc)" stroke="#FFFFFF" stroke-opacity=".09"/>
      <circle cx="${cx}" cy="${y + 64}" r="38" fill="none" stroke="url(#tx)" stroke-width="2.5"/>
      <clipPath id="av${i}"><circle cx="${cx}" cy="${y + 64}" r="34"/></clipPath>
      ${m.avatar ? `<image href="${m.avatar}" x="${cx - 34}" y="${y + 30}" width="68" height="68" clip-path="url(#av${i})" preserveAspectRatio="xMidYMid slice"/>` : `<circle cx="${cx}" cy="${y + 64}" r="34" fill="#1E4C99"/>`}
      ${m.last && Date.now() - new Date(m.last) < 7 * 864e5 ? `<circle cx="${cx + 27}" cy="${y + 91}" r="7" fill="#22C55E" stroke="#0B1220" stroke-width="3"><title>Actif cette semaine</title></circle>` : ""}
      <text x="${cx}" y="${y + 130}" text-anchor="middle" font-size="15.5" font-weight="700" fill="#F5F8FD">${esc(name)}</text>
      <text x="${cx}" y="${y + 150}" text-anchor="middle" font-size="12" fill="#60A5FA">@${esc(m.login)}</text>
      <text x="${cx}" y="${y + 176}" text-anchor="middle" font-size="12" fill="#8C9BB4">${act}</text>
    </g></a>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}">
<defs>${DEFS}<linearGradient id="tc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111B30"/><stop offset="1" stop-color="#090F1C"/></linearGradient></defs>
${cards}
</svg>
`;
}
