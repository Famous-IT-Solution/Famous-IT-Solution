// Builds live GitHub cards in the Famous IT brand style, straight from the GitHub GraphQL API.
// No third-party card service is involved, so the cards keep working when public instances go down.
//
//   GITHUB_TOKEN=... GH_LOGIN=Famous-IT-Solution OUT_DIR=dist node .github/scripts/build-profile-cards.mjs
//   PROFILE_MOCK=data.json OUT_DIR=dist node .github/scripts/build-profile-cards.mjs   (offline preview)
//
// Output: github-overview.svg, github-languages.svg, github-streak.svg, github-activity.svg

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { C, FONT, esc, r2, svgDoc, cardFrame } from './brand.mjs';

const LOGIN = process.env.GH_LOGIN || process.env.GITHUB_REPOSITORY_OWNER;
const TOKEN = process.env.GITHUB_TOKEN;
const OUT = process.env.OUT_DIR || 'dist';
const EXCLUDE = new Set((process.env.EXCLUDE_LANGS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));

// ─────────────────────────────── data ───────────────────────────────
async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors || json).slice(0, 400)}`);
  return json.data;
}

async function fetchData() {
  if (!TOKEN || !LOGIN) throw new Error('Set GITHUB_TOKEN and GH_LOGIN (or PROFILE_MOCK for an offline preview).');

  const { user } = await gql(
    `query($login:String!){ user(login:$login){
      login name createdAt followers{totalCount} pullRequests{totalCount} issues{totalCount}
      contributionsCollection{ contributionYears totalCommitContributions contributionCalendar{ totalContributions } }
    } }`,
    { login: LOGIN },
  );
  if (!user) throw new Error(`User ${LOGIN} not found`);

  const repos = [];
  let after = null;
  for (let page = 0; page < 10; page++) {
    const d = await gql(
      `query($login:String!,$after:String){ user(login:$login){
        repositories(first:100, after:$after, ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC){
          totalCount pageInfo{hasNextPage endCursor}
          nodes{ stargazerCount forkCount languages(first:10, orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name color } } } }
        } } }`,
      { login: LOGIN, after },
    );
    const r = d.user.repositories;
    repos.push(...r.nodes);
    if (!r.pageInfo.hasNextPage) break;
    after = r.pageInfo.endCursor;
  }

  const now = new Date();
  const byDate = new Map();
  for (const year of user.contributionsCollection.contributionYears) {
    const from = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    const to = end > now ? now : end;
    const d = await gql(
      `query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
        contributionsCollection(from:$from,to:$to){ contributionCalendar{ weeks{ contributionDays{ date contributionCount } } } }
      } }`,
      { login: LOGIN, from: from.toISOString(), to: to.toISOString() },
    );
    for (const w of d.user.contributionsCollection.contributionCalendar.weeks)
      for (const day of w.contributionDays) byDate.set(day.date, day.contributionCount);
  }

  const langs = new Map();
  for (const repo of repos)
    for (const e of repo.languages.edges) {
      const cur = langs.get(e.node.name) || { name: e.node.name, color: e.node.color || C.muted, size: 0 };
      cur.size += e.size;
      langs.set(e.node.name, cur);
    }

  return {
    login: user.login,
    name: user.name || user.login,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    prs: user.pullRequests.totalCount,
    issues: user.issues.totalCount,
    commitsYear: user.contributionsCollection.totalCommitContributions,
    contribYear: user.contributionsCollection.contributionCalendar.totalContributions,
    repoCount: repos.length,
    stars: repos.reduce((n, r) => n + r.stargazerCount, 0),
    forks: repos.reduce((n, r) => n + r.forkCount, 0),
    langs: [...langs.values()],
    days: [...byDate].map(([date, count]) => ({ date, count })),
    generatedAt: now.toISOString(),
  };
}

// ───────────────────────────── helpers ─────────────────────────────
const fmt = (n) => (n >= 1e6 ? `${r2(n / 1e6)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}k` : n >= 1e3 ? `${r2(n / 1e3)}k` : String(n));
const fmtDate = (iso, withYear = true) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC',
  });

function streaks(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const today = new Date().toISOString().slice(0, 10);
  const past = sorted.filter((d) => d.date <= today);
  let longest = { len: 0 }, run = null;
  for (const d of past) {
    if (d.count > 0) {
      run = run ? { ...run, len: run.len + 1, end: d.date } : { len: 1, start: d.date, end: d.date };
      if (run.len > longest.len) longest = run;
    } else run = null;
  }
  // current streak: today may still be empty without breaking the streak
  let i = past.length - 1;
  if (i >= 0 && past[i].count === 0) i--;
  let cur = { len: 0 };
  for (; i >= 0 && past[i].count > 0; i--) cur = { len: cur.len + 1, start: past[i].date, end: cur.end || past[i].date };
  const total = past.reduce((n, d) => n + d.count, 0);
  const first = past.find((d) => d.count > 0);
  return { total, first: first?.date, last: past.at(-1)?.date, cur, longest, past };
}

const glowFilter = (id) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

// Small stroke icons (24×24 grid).
const ICON = {
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  commit: 'M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8zM2 12h6M16 12h6',
  pr: 'M6 3a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5zM6 8v13M18 16a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5zM18 16V9a3 3 0 0 0-3-3h-4M13 3.5L10.5 6L13 8.5',
  issue: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18zM12 11a1 1 0 1 1 0 2a1 1 0 1 1 0-2z',
  repo: 'M5 4.5A2.5 2.5 0 0 1 7.5 2H19v16H7.5A2.5 2.5 0 0 0 5 20.5zM5 20.5A2.5 2.5 0 0 0 7.5 23H19v-5',
  people: 'M9 4a4 4 0 1 1 0 8a4 4 0 1 1 0-8zM2 21c0-3.9 3.1-7 7-7s7 3.1 7 7M16 4.3a4 4 0 0 1 0 7.4M18 14.3c2.4.8 4 3.1 4 5.7',
  fire: 'M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.3 1-3.8 2-5c.3 1.6 1 2.6 2 3c0-3.5-.6-6.3 1-9z',
};
const icon = (name, x, y, color, s = 1) =>
  `<path d="${ICON[name]}" transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${color}" stroke-width="${r2(1.8 / s)}" stroke-linecap="round" stroke-linejoin="round"/>`;

// ───────────────────────────── cards ─────────────────────────────
function overview(d, st) {
  const W = 600, H = 270, f = cardFrame(W, H, 'ov', 18);
  const since = new Date(d.createdAt).getUTCFullYear();
  const rows = [
    ['star', 'Total stars earned', d.stars, C.amber],
    ['commit', 'Commits (last 12 months)', d.commitsYear, C.cyan],
    ['pr', 'Pull requests', d.prs, C.sky],
    ['issue', 'Issues opened', d.issues, C.orange],
    ['repo', 'Public repositories', d.repoCount, C.blue],
    ['people', 'Followers', d.followers, C.gold],
  ];
  const R = 58, CIRC = 2 * Math.PI * R, cx = 482, cy = 152;
  const ratio = Math.min(1, d.contribYear / Math.max(1, st.total));
  const final = r2(CIRC * (1 - Math.max(0.06, ratio)));
  const body = `${f.open}
  <text x="28" y="44" font-size="19" font-weight="700" fill="${C.text}" class="fu">GitHub Overview</text>
  <text x="28" y="66" font-size="12.5" fill="${C.muted}" class="fu" style="animation-delay:.1s">@${esc(d.login)} · building since ${since}</text>
  ${rows
    .map(([ic, label, v, col], i) => {
      const y = 100 + i * 28;
      return `<g class="fu" style="animation-delay:${(0.15 + i * 0.08).toFixed(2)}s">
    ${icon(ic, 28, y - 14, col, 0.72)}
    <text x="54" y="${y}" font-size="14.5" fill="${C.soft}">${esc(label)}</text>
    <text x="372" y="${y}" font-size="15" font-weight="700" text-anchor="end" fill="#fff">${fmt(v)}</text>
  </g>`;
    })
    .join('\n  ')}
  <line x1="398" y1="86" x2="398" y2="236" stroke="${C.line}"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.line}" stroke-width="9"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#ovr)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${r2(CIRC)}" stroke-dashoffset="${final}" transform="rotate(-90 ${cx} ${cy})" filter="url(#ovg)">
    <animate attributeName="stroke-dashoffset" from="${r2(CIRC)}" to="${final}" dur="1.6s" calcMode="spline" keyTimes="0;1" keySplines=".22 1 .36 1" fill="freeze"/>
  </circle>
  <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">${fmt(st.total)}</text>
  <text x="${cx}" y="${cy + 26}" text-anchor="middle" font-size="11.5" fill="${C.muted}">contributions</text>
  <text x="${cx}" y="${cy + 84}" text-anchor="middle" font-size="12" fill="${C.cyan}">${fmt(d.contribYear)} in the last year</text>
${f.close}`;
  const defs = f.defs + glowFilter('ovg') + `<linearGradient id="ovr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>`;
  return svgDoc({
    w: W, h: H, defs, body, css: `text{font-family:${FONT}}`,
    title: `GitHub overview for ${d.login}`,
    desc: rows.map(([, l, v]) => `${l}: ${v}`).join('; ') + `; ${st.total} contributions in total.`,
  });
}

function languages(d) {
  const W = 600, H = 270, f = cardFrame(W, H, 'lg', 18);
  const list = d.langs.filter((l) => !EXCLUDE.has(l.name.toLowerCase())).sort((a, b) => b.size - a.size);
  const total = list.reduce((n, l) => n + l.size, 0) || 1;
  let top = list.slice(0, 8);
  const rest = list.slice(8).reduce((n, l) => n + l.size, 0);
  if (rest > 0) top = [...top.slice(0, 7), { name: 'Other', color: '#475569', size: rest + (top[7]?.size || 0) }];
  const BX = 28, BW = 544;
  let x = BX;
  const segs = top
    .map((l, i) => {
      const w = r2((l.size / total) * BW);
      const s = `<rect x="${r2(x)}" y="88" width="${w}" height="12" fill="${l.color}"><animate attributeName="width" from="0" to="${w}" dur=".9s" begin="${(0.2 + i * 0.08).toFixed(2)}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".22 1 .36 1"/></rect>`;
      x += w;
      return s;
    })
    .join('');
  const legend = top
    .map((l, i) => {
      const col = i % 2, row = Math.floor(i / 2), lx = BX + col * 280, ly = 142 + row * 32;
      const pct = ((l.size / total) * 100).toFixed(1);
      return `<g class="fu" style="animation-delay:${(0.3 + i * 0.06).toFixed(2)}s">
    <circle cx="${lx + 6}" cy="${ly - 5}" r="6" fill="${l.color}"/>
    <text x="${lx + 20}" y="${ly}" font-size="14.5" fill="${C.soft}">${esc(l.name)}</text>
    <text x="${lx + 252}" y="${ly}" text-anchor="end" font-size="14" font-weight="700" fill="#fff">${pct}%</text>
  </g>`;
    })
    .join('\n  ');
  const empty = top.length ? '' : `<text x="300" y="170" text-anchor="middle" font-size="14" fill="${C.muted}">Public repositories will show their languages here.</text>`;
  const body = `${f.open}
  <text x="28" y="44" font-size="19" font-weight="700" fill="${C.text}" class="fu">Most Used Languages</text>
  <text x="28" y="66" font-size="12.5" fill="${C.muted}" class="fu" style="animation-delay:.1s">By code size across ${d.repoCount} public repositories</text>
  <g clip-path="url(#lgbar)"><rect x="${BX}" y="88" width="${BW}" height="12" fill="${C.line}"/>${segs}</g>
  ${legend}${empty}
${f.close}`;
  const defs = f.defs + `<clipPath id="lgbar"><rect x="${BX}" y="88" width="${BW}" height="12" rx="6"/></clipPath>`;
  return svgDoc({
    w: W, h: H, defs, body, css: `text{font-family:${FONT}}`,
    title: 'Most used languages',
    desc: top.map((l) => `${l.name} ${((l.size / total) * 100).toFixed(1)}%`).join(', ') || 'No language data yet',
  });
}

function streak(st) {
  const W = 1200, H = 210, f = cardFrame(W, H, 'sk', 18);
  const range = (s) => (s?.len ? `${fmtDate(s.start)} – ${s.end === st.last ? 'Today' : fmtDate(s.end)}` : 'Start one today');
  const R = 52, CIRC = 2 * Math.PI * R;
  const col = (x, big, label, sub, color, delay) => `
  <g class="fu" style="animation-delay:${delay}s">
    <text x="${x}" y="96" text-anchor="middle" font-size="40" font-weight="800" fill="${color}">${esc(big)}</text>
    <text x="${x}" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="${C.text}">${esc(label)}</text>
    <text x="${x}" y="160" text-anchor="middle" font-size="13" fill="${C.muted}">${esc(sub)}</text>
  </g>`;
  const body = `${f.open}
  ${col(200, fmt(st.total), 'Total Contributions', st.first ? `${fmtDate(st.first)} – Today` : 'No contributions yet', '#fff', 0.1)}
  <line x1="400" y1="40" x2="400" y2="170" stroke="${C.line}"/>
  <g class="fu" style="animation-delay:.2s">
    <circle cx="600" cy="80" r="${R}" fill="none" stroke="${C.line}" stroke-width="7"/>
    <circle cx="600" cy="80" r="${R}" fill="none" stroke="url(#skr)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${r2(CIRC)}" stroke-dashoffset="0" transform="rotate(-90 600 80)" filter="url(#skg)">
      <animate attributeName="stroke-dashoffset" from="${r2(CIRC)}" to="0" dur="1.4s" calcMode="spline" keyTimes="0;1" keySplines=".22 1 .36 1" fill="freeze"/>
    </circle>
    <circle cx="600" cy="28" r="15" fill="${C.bg1}"/>
    <g filter="url(#skg)">
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="1.6s" repeatCount="indefinite"/>
      <path d="${ICON.fire}" transform="translate(591 17) scale(.75)" fill="${C.orange}"/>
    </g>
    <text x="600" y="94" text-anchor="middle" font-size="38" font-weight="800" fill="#fff">${st.cur.len}</text>
    <text x="600" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="${C.orange}">Current Streak</text>
    <text x="600" y="188" text-anchor="middle" font-size="13" fill="${C.muted}">${esc(range(st.cur))}</text>
  </g>
  <line x1="800" y1="40" x2="800" y2="170" stroke="${C.line}"/>
  ${col(1000, `${st.longest.len} day${st.longest.len === 1 ? "" : "s"}`, 'Longest Streak', range(st.longest), C.cyan, 0.3)}
${f.close}`;
  const defs = f.defs + glowFilter('skg') + `<linearGradient id="skr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.amber}"/></linearGradient>`;
  return svgDoc({
    w: W, h: H, defs, body, css: `text{font-family:${FONT}}`,
    title: 'Contribution streaks',
    desc: `${st.total} total contributions; current streak ${st.cur.len} day(s); longest streak ${st.longest.len} day(s).`,
  });
}

function activity(st, generatedAt) {
  const W = 1200, H = 330, f = cardFrame(W, H, 'ac', 18);
  const days = st.past.slice(-31);
  while (days.length < 31) days.unshift({ date: '', count: 0 });
  const L = 70, Rr = 1160, T = 80, B = 270, max = Math.max(4, ...days.map((d) => d.count));
  const nice = Math.ceil(max / 4) * 4;
  const X = (i) => r2(L + (i * (Rr - L)) / 30), Y = (v) => r2(B - (v / nice) * (B - T));
  const pts = days.map((d, i) => [X(i), Y(d.count)]);
  // smooth curve (Catmull-Rom → cubic Bézier); control points stay between their two data points,
  // so the line never shows a peak or dip that is not in the data
  let line = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]);
    const clamp = (v) => r2(Math.min(hi, Math.max(lo, v)));
    const c1 = [r2(p1[0] + (p2[0] - p0[0]) / 6), clamp(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [r2(p2[0] - (p3[0] - p1[0]) / 6), clamp(p2[1] - (p3[1] - p1[1]) / 6)];
    line += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  const area = `${line} L${Rr} ${B} L${L} ${B} Z`;
  const grid = [0, 1, 2, 3, 4]
    .map((g) => {
      const v = (nice / 4) * g, y = Y(v);
      return `<line x1="${L}" y1="${y}" x2="${Rr}" y2="${y}" stroke="${C.line}" stroke-dasharray="${g ? '3 6' : ''}"/>
  <text x="${L - 14}" y="${y + 4}" text-anchor="end" font-size="12" fill="${C.dim}">${v}</text>`;
    })
    .join('');
  const labels = days
    .map((d, i) => (i % 5 === 0 || i === 30) && d.date ? `<text x="${X(i)}" y="${B + 24}" text-anchor="middle" font-size="12" fill="${C.dim}">${fmtDate(d.date, false)}</text>` : '')
    .join('');
  const dots = pts
    .map(([x, y], i) =>
      days[i].count > 0
        ? `<circle cx="${x}" cy="${y}" r="4.5" fill="${C.bg0}" stroke="${C.orange}" stroke-width="2.5" class="fi" style="animation-delay:${(0.6 + i * 0.04).toFixed(2)}s"><title>${days[i].date}: ${days[i].count}</title></circle>`
        : '',
    )
    .join('');
  const sum = days.reduce((n, d) => n + d.count, 0);
  const body = `${f.open}
  <text x="32" y="44" font-size="19" font-weight="700" fill="${C.text}">Contribution Activity</text>
  <text x="32" y="64" font-size="12.5" fill="${C.muted}">Last 31 days · ${sum} contributions · peak ${Math.max(...days.map((d) => d.count))} in a day</text>
  <text x="1168" y="44" text-anchor="end" font-size="12" fill="${C.dim}">Updated ${fmtDate(generatedAt)}</text>
  ${grid}
  <path d="${area}" fill="url(#aca)" class="fi" style="animation-delay:.5s"/>
  <path d="${line}" fill="none" stroke="url(#acl)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="0" filter="url(#acg)">
    <animate attributeName="stroke-dashoffset" from="1" to="0" dur="2s" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1" fill="freeze"/>
  </path>
  ${dots}
  ${labels}
${f.close}`;
  const defs = f.defs + glowFilter('acg') + `
    <linearGradient id="aca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".35"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>
    <linearGradient id="acl" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset=".6" stop-color="${C.blue}"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>`;
  return svgDoc({
    w: W, h: H, defs, body, css: `text{font-family:${FONT}}`,
    title: 'Contribution activity, last 31 days',
    desc: `${sum} contributions in the last 31 days.`,
  });
}

// ─────────────────────────────── main ───────────────────────────────
const data = process.env.PROFILE_MOCK ? JSON.parse(readFileSync(process.env.PROFILE_MOCK, 'utf8')) : await fetchData();
const st = streaks(data.days);
mkdirSync(OUT, { recursive: true });
const files = {
  'github-overview.svg': overview(data, st),
  'github-languages.svg': languages(data),
  'github-streak.svg': streak(st),
  'github-activity.svg': activity(st, data.generatedAt || new Date().toISOString()),
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(`${OUT}/${name}`, svg);
  console.log(`✓ ${OUT}/${name}`);
}
console.log(`${data.login}: ${st.total} contributions, current streak ${st.cur.len}, longest ${st.longest.len}`);
