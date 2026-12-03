// Builds the static, animated brand art in /assets.
// Run from the repository root:  node .github/scripts/build-brand-assets.mjs
// Edit the CONTENT block below (numbers, services, prices), then run it again.

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { C, FONT, MONO, esc, rng, r2, svgDoc, cardFrame } from './brand.mjs';

const OUT = 'assets';
mkdirSync(OUT, { recursive: true });

// ───────────────────────────── CONTENT ─────────────────────────────
const CONTENT = {
  chips: ['Web Development', 'UI/UX Design', 'Digital Marketing', 'SEO', 'Cyber Security'],
  impact: [
    { value: 50, suffix: '+', label: 'Projects Delivered', note: 'Web · Design · Marketing', p: 0.82, a: C.cyan, b: C.blue },
    { value: 100, suffix: '+', label: 'Happy Clients', note: 'Bangladesh & worldwide', p: 0.94, a: C.orange, b: C.amber },
    { value: 14, suffix: '', label: 'Digital Services', note: 'One partner, end to end', p: 0.7, a: C.sky, b: C.cyan },
    { value: 5, suffix: '.0', label: 'Client Rating', note: 'Satisfaction guaranteed', p: 1, a: C.gold, b: C.amber, star: true },
  ],
  process: [
    { title: 'Discovery Call', lines: ['We listen to your goals,', 'audience and budget.'] },
    { title: 'Strategy & Plan', lines: ['A clear roadmap, scope', 'and timeline you can trust.'] },
    { title: 'Design & Build', lines: ['Pixel-perfect design and', 'clean, scalable code.'] },
    { title: 'Launch & Grow', lines: ['Go live, then grow with', 'data, SEO and support.'] },
  ],
};

const write = (name, content) => {
  writeFileSync(`${OUT}/${name}`, content);
  console.log(`✓ ${OUT}/${name}  (${(content.length / 1024).toFixed(1)} KB)`);
};

// The layered "F" mark, drawn after the Famous IT logo (blue / orange / light stripes + pixels).
function fMark(id) {
  const px = [
    [196, 60, 10, C.sky], [216, 78, 7, C.royal], [190, 102, 12, C.orange], [212, 118, 9, C.amber],
    [232, 100, 6, C.cyan], [186, 152, 11, '#F97316'], [208, 164, 8, '#EF4444'], [228, 146, 7, '#22C55E'],
    [200, 186, 9, C.orange], [178, 200, 7, '#A855F7'],
  ];
  return `
  <path d="M10 220 V80 Q10 10 80 10 H215 L200 52 H86 Q52 52 52 86 V220 Z" fill="url(#${id}B)"/>
  <path d="M64 220 V126 Q64 92 98 92 H182 L168 132 H112 Q104 132 104 140 V220 Z" fill="url(#${id}O)"/>
  <path d="M116 220 V170 Q116 150 136 150 H152 L126 220 Z" fill="url(#${id}L)"/>
  ${px
    .map(
      ([x, y, s, c], i) =>
        `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1.5" fill="${c}"><animate attributeName="opacity" values="1;.35;1" dur="${2.4 + (i % 4) * 0.7}s" begin="${(i * 0.37).toFixed(2)}s" repeatCount="indefinite"/></rect>`,
    )
    .join('\n  ')}`;
}

function fMarkDefs(id) {
  return `
    <linearGradient id="${id}B" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="${C.royal}"/><stop offset=".6" stop-color="${C.blue}"/><stop offset="1" stop-color="#7DD3FC"/></linearGradient>
    <linearGradient id="${id}O" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#EA580C"/><stop offset="1" stop-color="${C.amber}"/></linearGradient>
    <linearGradient id="${id}L" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0F2FE"/><stop offset="1" stop-color="#93C5FD"/></linearGradient>`;
}

// ─────────────────────────────── HERO ───────────────────────────────
function hero() {
  const W = 1200, H = 460, cx = 235, cy = 210;
  const rand = rng(2025);

  const stars = Array.from({ length: 38 }, () => {
    const x = r2(20 + rand() * 1160), y = r2(16 + rand() * 380), r = r2(0.6 + rand() * 1.3);
    const d = (2 + rand() * 4).toFixed(1), b = (rand() * 4).toFixed(1);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#BFE9FF"><animate attributeName="opacity" values=".15;.9;.15" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></circle>`;
  }).join('');

  // pixels streaming out of the mark, like the logo
  const stream = Array.from({ length: 14 }, (_, i) => {
    const x = r2(cx + 70 + rand() * 30), y = r2(cy - 60 + rand() * 120), s = r2(4 + rand() * 7);
    const dx = r2(90 + rand() * 120), dy = r2(-40 + rand() * 80), d = (3 + rand() * 3).toFixed(1), b = (rand() * 5).toFixed(1);
    const c = [C.cyan, C.orange, C.sky, C.amber, C.royal][i % 5];
    return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1" fill="${c}">
      <animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;.9;0" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></rect>`;
  }).join('');

  let cx0 = 432;
  const chips = CONTENT.chips
    .map((t) => {
      const w = Math.round(t.length * 7.9 + 32);
      const g = `<rect x="${cx0}" y="350" width="${w}" height="34" rx="17" fill="${C.cyan}" fill-opacity=".08" stroke="${C.cyan}" stroke-opacity=".38"/>
      <text x="${cx0 + w / 2}" y="372" text-anchor="middle" font-size="14" font-weight="600" fill="#E0F2FE">${esc(t)}</text>`;
      cx0 += w + 10;
      return g;
    })
    .join('');

  const defs = `
    <clipPath id="hf"><rect width="${W}" height="${H}" rx="24"/></clipPath>
    <linearGradient id="hbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset=".55" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg2}"/></linearGradient>
    <filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="60"/></filter>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${C.line}" stroke-width="1"/></pattern>
    <radialGradient id="gfade" cx="35%" cy="45%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="gmask"><rect width="${W}" height="${H}" fill="url(#gfade)"/></mask>
    <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".10"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="${C.blue}" stop-opacity=".45"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient>
    <linearGradient id="ring" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>
    <linearGradient id="t1" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="760" y2="0" spreadMethod="repeat">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset=".38" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#7FE9FF"/><stop offset=".62" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="760 0" dur="5s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="t2" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="760" y2="0" spreadMethod="repeat">
      <stop offset="0" stop-color="${C.orange}"/><stop offset=".38" stop-color="${C.amber}"/><stop offset=".5" stop-color="#FFE3A3"/><stop offset=".62" stop-color="${C.amber}"/><stop offset="1" stop-color="${C.orange}"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="760 0" dur="5s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>
    <linearGradient id="sline" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity=".5"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></linearGradient>
    ${fMarkDefs('hm')}`;

  const css = `
    text{font-family:${FONT}}
    .pop{animation:pop 1.1s cubic-bezier(.2,.9,.3,1.25) both;transform-origin:${cx}px ${cy}px}
    @keyframes pop{from{opacity:0;transform:scale(.55) rotate(-8deg)}to{opacity:1;transform:none}}
    .pulse{animation:pulse 2s ease-out infinite;transform-origin:48px 436px}
    @keyframes pulse{from{opacity:.8;transform:scale(1)}to{opacity:0;transform:scale(3)}}`;

  const body = `
<g clip-path="url(#hf)">
  <rect width="${W}" height="${H}" fill="url(#hbg)"/>
  <g filter="url(#blur)">
    <circle cx="230" cy="200" r="170" fill="${C.royal}" opacity=".5"><animateTransform attributeName="transform" type="translate" values="0 0;50 -25;0 0" dur="14s" repeatCount="indefinite"/></circle>
    <circle cx="1000" cy="40" r="210" fill="${C.cyan}" opacity=".16"><animateTransform attributeName="transform" type="translate" values="0 0;-70 35;0 0" dur="18s" repeatCount="indefinite"/></circle>
    <circle cx="820" cy="480" r="190" fill="${C.orange}" opacity=".16"><animateTransform attributeName="transform" type="translate" values="0 0;60 -35;0 0" dur="16s" repeatCount="indefinite"/></circle>
  </g>
  <g mask="url(#gmask)" opacity=".5">
    <rect y="-40" width="${W}" height="${H + 80}" fill="url(#grid)"><animateTransform attributeName="transform" type="translate" from="0 0" to="0 40" dur="5s" repeatCount="indefinite"/></rect>
  </g>
  ${stars}
  <rect x="-320" y="0" width="320" height="${H}" fill="url(#beam)"><animate attributeName="x" from="-320" to="${W + 320}" dur="7s" repeatCount="indefinite"/></rect>

  <!-- orbit system -->
  <circle cx="${cx}" cy="${cy}" r="135" fill="url(#halo)"/>
  <circle cx="${cx}" cy="${cy}" r="150" fill="none" stroke="${C.cyan}" stroke-opacity=".3" stroke-dasharray="2 9">
    <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="40s" repeatCount="indefinite"/></circle>
  <circle cx="${cx}" cy="${cy}" r="176" fill="none" stroke="url(#ring)" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="90 40 6 40">
    <animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="30s" repeatCount="indefinite"/></circle>
  <g filter="url(#glow)">
    <circle cx="${cx + 150}" cy="${cy}" r="5" fill="${C.cyan}"><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="9s" repeatCount="indefinite"/></circle>
    <circle cx="${cx - 176}" cy="${cy}" r="4" fill="${C.orange}"><animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="14s" repeatCount="indefinite"/></circle>
  </g>
  ${stream}
  <g class="pop"><g transform="translate(${cx - 112} ${cy - 115})">${fMark('hm')}</g></g>

  <!-- wordmark -->
  <rect x="412" y="96" width="4" height="196" rx="2" fill="url(#bar)" class="fi" style="animation-delay:.2s"/>
  <g class="fu" style="animation-delay:.15s">
    <rect x="432" y="104" width="10" height="10" transform="rotate(45 437 109)" fill="${C.cyan}"/>
    <text x="452" y="115" font-size="15" font-weight="700" letter-spacing="4" fill="${C.cyan}">DIGITAL GROWTH PARTNER · SINCE 2025</text>
  </g>
  <text x="428" y="196" font-size="78" font-weight="800" letter-spacing="1" fill="url(#t1)" class="fu" style="animation-delay:.3s">FAMOUS</text>
  <text x="428" y="276" font-size="76" font-weight="800" letter-spacing="1" fill="url(#t2)" class="fu" style="animation-delay:.45s">IT SOLUTIONS</text>
  <text x="432" y="326" font-size="25" fill="${C.soft}" class="fu" style="animation-delay:.6s">Your Trusted Digital Growth Partner</text>
  <g class="fu" style="animation-delay:.8s">${chips}</g>

  <!-- status bar -->
  <rect x="0" y="410" width="${W}" height="50" fill="${C.bg0}" fill-opacity=".72"/>
  <rect x="0" y="410" width="${W}" height="1" fill="url(#sline)"/>
  <circle cx="48" cy="436" r="5" fill="${C.green}" class="pulse"/>
  <circle cx="48" cy="436" r="5" fill="${C.green}"/>
  <text x="62" y="441" font-size="14" font-weight="700" letter-spacing="1.5" fill="${C.green}">AVAILABLE 24/7</text>
  <text x="600" y="441" font-size="14" text-anchor="middle" fill="${C.muted}">Netrakona, Bangladesh  →  serving clients worldwide</text>
  <text x="1160" y="441" font-size="14" font-weight="600" text-anchor="end" fill="${C.cyan}">famousit-solutions.com</text>
</g>`;

  return svgDoc({
    w: W, h: H, defs, css, body,
    title: 'Famous IT Solutions — Your Trusted Digital Growth Partner',
    desc: 'Animated banner: Famous IT Solutions, a digital agency from Netrakona, Bangladesh, offering web development, UI/UX design, digital marketing, SEO and cyber security to clients worldwide.',
  });
}

// ────────────────────────────── DIVIDER ──────────────────────────────
function divider() {
  const defs = `
    <linearGradient id="dl" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".2" stop-color="${C.cyan}"/><stop offset=".5" stop-color="${C.blue}"/><stop offset=".8" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></linearGradient>
    <radialGradient id="ds"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${C.cyan}" stop-opacity=".8"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>`;
  const body = `
<rect x="0" y="11" width="1200" height="2" fill="url(#dl)" opacity=".85"/>
<ellipse cx="0" cy="12" rx="70" ry="3.5" fill="url(#ds)"><animate attributeName="cx" from="-80" to="1280" dur="4.5s" repeatCount="indefinite"/></ellipse>
<rect x="593" y="5" width="14" height="14" transform="rotate(45 600 12)" fill="${C.bg0}" stroke="${C.cyan}" stroke-width="2"/>
<rect x="597" y="9" width="6" height="6" transform="rotate(45 600 12)" fill="${C.orange}"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></rect>`;
  return svgDoc({ w: 1200, h: 24, defs, body, title: 'Section divider', desc: 'Animated gradient line' });
}

// ─────────────────────────── ABOUT (code card) ───────────────────────────
function about() {
  const W = 1200, FS = 18, CW = FS * 0.6, LH = 30, X0 = 100, Y0 = 104;
  const col = { kw: C.orange, ty: C.cyan, pr: '#7DD3FC', st: '#F5C66B', nu: '#C4A1FF', bo: '#FF7AB2', pn: '#8FA3BF', id: C.text, fn: '#4FD1FF', cm: C.dim };
  const kv = (k, v) => [[`  ${k}`, 'pr'], [':' + ' '.repeat(Math.max(1, 11 - k.length)), 'pn'], ...v, [',', 'pn']];
  const arr = (items) => [['[', 'pn'], ...items.flatMap((s, i) => (i ? [[', ', 'pn'], [`"${s}"`, 'st']] : [[`"${s}"`, 'st']])), [']', 'pn']];
  const lines = [
    [['// famous-it.config.ts — We Build Digital Futures', 'cm']],
    [],
    [['export ', 'kw'], ['const ', 'kw'], ['famousIT', 'id'], [': ', 'pn'], ['Agency', 'ty'], [' = {', 'pn']],
    kv('name', [['"Famous IT Solutions"', 'st']]),
    kv('tagline', [['"Your Trusted Digital Growth Partner"', 'st']]),
    kv('founded', [['2025', 'nu']]),
    kv('hq', [['"Netrakona Sadar, Bangladesh"', 'st']]),
    kv('clients', [['"100+ across the globe"', 'st']]),
    kv('services', arr(['Web', 'UI/UX', 'Marketing', 'SEO', 'Security', 'Video'])),
    kv('stack', arr(['Next.js', 'React', 'Node.js', 'Tailwind', 'Figma'])),
    [...kv('product', [['"EasyDreamWeb"', 'st']]), ['        // no-code website builder', 'cm']],
    kv('promise', arr(['Fast delivery', 'Quality first', '100% privacy'])),
    [...kv('available', [['true', 'bo']]), ['                // 24/7, every day', 'cm']],
    [['};', 'pn']],
    [],
    [['await ', 'kw'], ['famousIT', 'id'], ['.', 'pn'], ['grow', 'fn'], ['(', 'pn'], ['yourBusiness', 'id'], [');', 'pn'], ['  // → let’s build something famous', 'cm']],
  ];
  const H = Y0 + (lines.length - 1) * LH + 30 + 34;
  const CYCLE = 18, CPS = 70;

  // typing schedule
  let t = 0.6;
  const sched = lines.map((ln) => {
    const len = ln.reduce((n, [s]) => n + [...s].length, 0);
    const d = len ? Math.max(0.15, len / CPS) : 0.12;
    const s = { start: t, end: t + d, len };
    t += d + 0.06;
    return s;
  });
  const fadeA = CYCLE - 1.1, fadeB = CYCLE - 0.4;
  const k = (s) => (s / CYCLE).toFixed(4);

  const clips = [], texts = [], nums = [], mini = [];
  lines.forEach((ln, i) => {
    const y = Y0 + i * LH, { start, end, len } = sched[i];
    const w = r2(len * CW + 4);
    nums.push(`<text x="${X0 - 28}" y="${y}" text-anchor="end" fill="#3B4A66">${i + 1}</text>`);
    if (!len) return;
    clips.push(`<clipPath id="c${i}"><rect x="${X0}" y="${y - 22}" width="${w}" height="${LH}"><animate attributeName="width" values="0;0;${w};${w}" keyTimes="0;${k(start)};${k(end)};1" dur="${CYCLE}s" repeatCount="indefinite"/></rect></clipPath>`);
    const spans = ln.map(([s, c]) => `<tspan fill="${col[c]}"${c === 'cm' ? ' font-style="italic"' : ''}>${esc(s)}</tspan>`).join('');
    texts.push(`<text x="${X0}" y="${y}" clip-path="url(#c${i})" textLength="${r2(len * CW)}" lengthAdjust="spacing" xml:space="preserve">${spans}</text>`);
    let mx = 1112;
    ln.forEach(([s, c]) => {
      const L = [...s].length;
      if (s.trim()) mini.push(`<rect x="${r2(mx)}" y="${r2(60 + i * 5)}" width="${r2(L * 0.9)}" height="2.6" rx="1" fill="${col[c]}" opacity=".55"/>`);
      mx += L * 0.9;
    });
  });

  // cursor path across the whole cycle
  const kt = [0], xs = [X0], ys = [Y0 - 19];
  sched.forEach((s, i) => {
    const y = Y0 + i * LH - 19;
    kt.push(s.start, s.end); xs.push(X0, r2(X0 + s.len * CW + 2)); ys.push(y, y);
  });
  kt.push(CYCLE); xs.push(xs.at(-1)); ys.push(ys.at(-1));
  const KT = kt.map(k).join(';');
  const lastY = Y0 + (lines.length - 1) * LH - 19;

  const f = cardFrame(W, H, 'ab', 18);
  const defs = f.defs + clips.join('') + `
    <linearGradient id="sb" x1="0" x2="1"><stop offset="0" stop-color="${C.royal}"/><stop offset="1" stop-color="#0891B2"/></linearGradient>`;
  const css = `
    text{font-family:${MONO};font-size:${FS}px}
    .ui{font-family:${FONT}}
    .blink{animation:blink 1s steps(1) infinite}
    @keyframes blink{50%{opacity:0}}`;

  const body = `${f.open}
  <rect width="${W}" height="46" fill="${C.bg2}"/>
  <circle cx="28" cy="23" r="7" fill="#FF5F57"/><circle cx="52" cy="23" r="7" fill="#FEBC2E"/><circle cx="76" cy="23" r="7" fill="#28C840"/>
  <rect x="104" y="8" width="240" height="38" rx="8" fill="${C.bg1}"/>
  <rect x="104" y="44" width="240" height="2" fill="${C.cyan}"/>
  <rect x="118" y="19" width="22" height="16" rx="3" fill="${C.blue}"/>
  <text x="129" y="31" text-anchor="middle" class="ui" font-size="10" font-weight="800" fill="#fff" style="font-size:10px">TS</text>
  <text x="150" y="32" class="ui" fill="${C.text}" style="font-size:14px">famous-it.config.ts</text>
  <text x="1176" y="31" text-anchor="end" class="ui" fill="${C.dim}" style="font-size:13px">FAMOUS IT SOLUTIONS · HQ</text>
  <rect x="1104" y="54" width="76" height="${H - 46 - 34 - 16}" rx="4" fill="${C.bg0}" fill-opacity=".5"/>
  ${mini.join('')}
  <rect x="${X0 - 70}" y="${Y0 - 21}" width="1060" height="${LH}" fill="#fff" fill-opacity=".035">
    <animate attributeName="y" calcMode="discrete" values="${ys.map((y) => y - 2).join(';')}" keyTimes="${KT}" dur="${CYCLE}s" repeatCount="indefinite"/>
  </rect>
  ${nums.join('')}
  <g>
    <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;${k(fadeA)};${k(fadeB)};1" dur="${CYCLE}s" repeatCount="indefinite"/>
    ${texts.join('\n    ')}
  </g>
  <rect x="${r2(X0 + sched.at(-1).len * CW + 2)}" y="${lastY}" width="10" height="23" rx="1.5" fill="${C.cyan}" class="blink">
    <animate attributeName="x" values="${xs.join(';')}" keyTimes="${KT}" dur="${CYCLE}s" repeatCount="indefinite"/>
    <animate attributeName="y" calcMode="discrete" values="${ys.join(';')}" keyTimes="${KT}" dur="${CYCLE}s" repeatCount="indefinite"/>
  </rect>
  <rect x="0" y="${H - 34}" width="${W}" height="34" fill="url(#sb)"/>
  <g class="ui" fill="#fff" style="font-size:13px">
    <circle cx="26" cy="${H - 17}" r="4" fill="none" stroke="#fff" stroke-width="2"/>
    <text x="38" y="${H - 12}" class="ui" style="font-size:13px" fill="#fff">main</text>
    <text x="90" y="${H - 12}" class="ui" style="font-size:13px" fill="#fff">✓ 0 problems</text>
    <text x="1176" y="${H - 12}" text-anchor="end" class="ui" style="font-size:13px" fill="#fff">TypeScript   ·   UTF-8   ·   Built in Bangladesh   ·   ● Live</text>
  </g>
${f.close}`;

  return svgDoc({
    w: W, h: H, defs, css, body,
    title: 'famous-it.config.ts',
    desc: 'A code editor typing out the Famous IT Solutions profile: founded 2025 in Netrakona Sadar, Bangladesh; 100+ clients worldwide; services web, UI/UX, marketing, SEO, security and video; stack Next.js, React, Node.js, Tailwind and Figma; product EasyDreamWeb; available 24/7.',
  });
}

// ─────────────────────────────── IMPACT ───────────────────────────────
function impact() {
  const W = 1200, H = 250, cw = 282, gap = 24, R = 56, CIRC = 2 * Math.PI * R;
  let defs = `<filter id="ig" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const cards = CONTENT.impact.map((s, i) => {
    const x = i * (cw + gap), cx = x + cw / 2, cy = 92, delay = 0.25 + i * 0.2;
    const dash = r2(CIRC), final = r2(CIRC * (1 - s.p));
    defs += `
    <linearGradient id="ig${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient>
    <linearGradient id="ib${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg0}"/></linearGradient>
    <linearGradient id="ie${i}" x1="0" x2="1"><stop offset="0" stop-color="${s.a}" stop-opacity="0"/><stop offset=".5" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}" stop-opacity="0"/></linearGradient>`;

    // count-up frames; the final frame is visible by default so it shows even without animation
    const N = 12, step = 0.09;
    const frames = Array.from({ length: N + 1 }, (_, j) => {
      const e = 1 - Math.pow(1 - j / N, 3);
      return s.star ? (s.value * e).toFixed(1) : Math.round(s.value * e) + s.suffix;
    });
    frames[N] = `${s.value}${s.suffix}`;
    const frameEls = frames
      .map((label, j) => {
        const at = (delay + j * step).toFixed(2);
        const anim = j === N
          ? `<set attributeName="visibility" to="hidden" begin="0s" dur="${at}s"/>`
          : `<set attributeName="visibility" to="visible" begin="${at}s" dur="${step}s"/>`;
        return `<text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="34" font-weight="800" fill="#fff" visibility="${j === N ? 'visible' : 'hidden'}">${esc(label)}${anim}</text>`;
      })
      .join('');
    const star = s.star
      ? (() => {
          const pts = Array.from({ length: 10 }, (_, q) => {
            const ang = -Math.PI / 2 + (q * Math.PI) / 5, rr = q % 2 ? 5 : 11;
            return `${r2(cx + rr * Math.cos(ang))},${r2(cy + 34 + rr * Math.sin(ang))}`;
          }).join(' ');
          return `<polygon points="${pts}" fill="${C.amber}" filter="url(#ig)"><animate attributeName="opacity" values="1;.55;1" dur="2.2s" repeatCount="indefinite"/></polygon>`;
        })()
      : '';
    return `
  <g class="fu" style="animation-delay:${(i * 0.12).toFixed(2)}s">
    <rect x="${x + 0.5}" y="0.5" width="${cw - 1}" height="${H - 1}" rx="20" fill="url(#ib${i})" stroke="${C.line}"/>
    <rect x="${x + 30}" y="0" width="${cw - 60}" height="2" fill="url(#ie${i})"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.line}" stroke-width="9"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#ig${i})" stroke-width="9" stroke-linecap="round" stroke-dasharray="${dash}" stroke-dashoffset="${final}" transform="rotate(-90 ${cx} ${cy})" filter="url(#ig)">
      <animate attributeName="stroke-dashoffset" values="${dash};${dash};${final}" keyTimes="0;${(delay / (delay + 1.6)).toFixed(3)};1" calcMode="spline" keySplines="0 0 1 1;.22 1 .36 1" dur="${(delay + 1.6).toFixed(2)}s" fill="freeze"/>
    </circle>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="10 ${r2(CIRC - 10)}">
      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${6 + i}s" repeatCount="indefinite"/>
    </circle>
    ${frameEls}
    ${star}
    <text x="${cx}" y="188" text-anchor="middle" font-size="19" font-weight="700" fill="${C.text}">${esc(s.label)}</text>
    <text x="${cx}" y="214" text-anchor="middle" font-size="13.5" fill="${C.muted}">${esc(s.note)}</text>
  </g>`;
  });
  const css = `text{font-family:${FONT}}`;
  return svgDoc({
    w: W, h: H, defs, css, body: cards.join(''),
    title: 'Our impact',
    desc: CONTENT.impact.map((s) => `${s.value}${s.suffix} ${s.label}`).join(', '),
  });
}

// ─────────────────────────────── PROCESS ───────────────────────────────
function processSvg() {
  const W = 1200, H = 300, xs = [150, 450, 750, 1050], cy = 122, R = 40, CYC = 4.8;
  const f = cardFrame(W, H, 'pr');
  const defs = f.defs + `
    <linearGradient id="pl" gradientUnits="userSpaceOnUse" x1="150" y1="0" x2="1050" y2="0"><stop offset="0" stop-color="${C.cyan}"/><stop offset=".55" stop-color="${C.blue}"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>
    <radialGradient id="comet"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
    <filter id="pg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const nodes = CONTENT.process.map((p, i) => {
    const x = xs[i], begin = ((i / 3) * CYC * 0.92).toFixed(2);
    const c = [C.cyan, C.sky, C.blue, C.orange][i];
    return `
  <g class="fu" style="animation-delay:${(0.15 + i * 0.15).toFixed(2)}s">
    <circle cx="${x}" cy="${cy}" r="${R}" fill="none" stroke="${c}" stroke-width="2" opacity="0">
      <animate attributeName="r" values="${R};${R + 26};${R + 26}" keyTimes="0;.22;1" dur="${CYC}s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values=".9;0;0" keyTimes="0;.22;1" dur="${CYC}s" begin="${begin}s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${x}" cy="${cy}" r="${R}" fill="${C.bg1}" stroke="${c}" stroke-width="2.5"/>
    <circle cx="${x}" cy="${cy}" r="${R - 9}" fill="${c}" fill-opacity=".1"/>
    <text x="${x}" y="${cy + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${c}">0${i + 1}</text>
    <text x="${x}" y="210" text-anchor="middle" font-size="20" font-weight="700" fill="${C.text}">${esc(p.title)}</text>
    <text x="${x}" y="238" text-anchor="middle" font-size="14.5" fill="${C.muted}">${esc(p.lines[0])}</text>
    <text x="${x}" y="259" text-anchor="middle" font-size="14.5" fill="${C.muted}">${esc(p.lines[1])}</text>
  </g>`;
  });
  const body = `${f.open}
  <text x="600" y="44" text-anchor="middle" font-size="13" font-weight="700" letter-spacing="5" fill="${C.cyan}">HOW WE WORK</text>
  <line x1="150" y1="${cy}" x2="1050" y2="${cy}" stroke="${C.line}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
  <line x1="150" y1="${cy}" x2="1050" y2="${cy}" stroke="url(#pl)" stroke-width="3" stroke-dasharray="900 900" stroke-dashoffset="900">
    <animate attributeName="stroke-dashoffset" values="900;0;0" keyTimes="0;.92;1" dur="${CYC}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="1;1;0" keyTimes="0;.92;1" dur="${CYC}s" repeatCount="indefinite"/>
  </line>
  ${nodes.join('')}
  <circle cx="150" cy="${cy}" r="11" fill="url(#comet)" filter="url(#pg)">
    <animate attributeName="cx" values="150;1050;1050" keyTimes="0;.92;1" dur="${CYC}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="1;1;0" keyTimes="0;.92;1" dur="${CYC}s" repeatCount="indefinite"/>
  </circle>
${f.close}`;
  return svgDoc({
    w: W, h: H, defs, body, css: `text{font-family:${FONT}}`,
    title: 'How we work',
    desc: CONTENT.process.map((p, i) => `${i + 1}. ${p.title}: ${p.lines.join(' ')}`).join(' '),
  });
}

// ──────────────────────────── EASYDREAMWEB ────────────────────────────
function easyDreamWeb() {
  const W = 1200, H = 460, CYC = 9;
  const logoPath = `${OUT}/brand/easydreamweb-logo.png`;
  const logo = existsSync(logoPath) ? readFileSync(logoPath).toString('base64') : null;
  const f = cardFrame(W, H, 'ed', 24);
  const k = (s) => (s / CYC).toFixed(3);
  // appear(a,b): fades/slides in between seconds a and b, holds, fades out at the end of the loop
  const appear = (a, b, dy = 14) => `
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${k(a)};${k(b)};${k(CYC - 0.8)};${k(CYC - 0.3)};1" dur="${CYC}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 ${dy};0 ${dy};0 0;0 0" keyTimes="0;${k(a)};${k(b)};1" dur="${CYC}s" repeatCount="indefinite"/>`;

  const feats = [
    ['No coding needed', 'bKash · Nagad · Card'],
    ['Own domain + SSL', 'Courier integration'],
    ['Bangla & English', 'SEO-ready + analytics'],
  ];
  const featEls = feats
    .flatMap((row, r) =>
      row.map((t, c) => {
        const x = 52 + c * 240, y = 312 + r * 34;
        return `<circle cx="${x + 9}" cy="${y - 5}" r="9" fill="${C.cyan}" fill-opacity=".14" stroke="${C.cyan}" stroke-opacity=".6"/>
      <path d="M${x + 4.5} ${y - 5} l3 3 l6 -6" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="${x + 26}" y="${y}" font-size="15.5" fill="${C.soft}">${esc(t)}</text>`;
      }),
    )
    .join('');

  const BX = 600, BY = 40, BW = 560, BH = 384; // browser
  const vx = BX + 12, vy = BY + 52, vw = BW - 24;
  const cardsEls = [0, 1, 2]
    .map((i) => {
      const x = vx + 16 + i * 172, y = vy + 178, a = 1.5 + i * 0.2;
      const g = [[C.blue, C.cyan], [C.orange, C.amber], ['#7C3AED', '#EC4899']][i];
      return `<g opacity="0">${appear(a, a + 0.4, 18)}
        <rect x="${x}" y="${y}" width="158" height="104" rx="10" fill="#fff" stroke="#E2E8F0"/>
        <rect x="${x + 8}" y="${y + 8}" width="142" height="50" rx="7" fill="url(#ec${i})"/>
        <rect x="${x + 10}" y="${y + 68}" width="96" height="8" rx="4" fill="#1E293B"/>
        <text x="${x + 10}" y="${y + 95}" font-size="12" font-weight="700" fill="${C.orange}">Tk ${['1,250', '890', '2,400'][i]}</text>
        <rect x="${x + 112}" y="${y + 84}" width="36" height="14" rx="7" fill="#0F172A"/>
      </g>`;
    })
    .join('');

  const defs = f.defs + `
    <linearGradient id="eg" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>
    <linearGradient id="eh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.royal}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>
    <linearGradient id="ec0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.blue}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>
    <linearGradient id="ec1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.amber}"/></linearGradient>
    <linearGradient id="ec2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#EC4899"/></linearGradient>
    <filter id="eb" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="50"/></filter>
    <filter id="es" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000" flood-opacity=".45"/></filter>
    <clipPath id="vp"><rect x="${vx}" y="${vy}" width="${vw}" height="${BH - 64}" rx="8"/></clipPath>`;

  const logoEl = logo
    ? `<image x="50" y="44" width="290" height="75" href="data:image/png;base64,${logo}"/>`
    : `<text x="52" y="96" font-size="38" font-weight="800" fill="#fff">EasyDream<tspan fill="${C.sky}">Web</tspan></text>`;

  const body = `${f.open}
  <circle cx="900" cy="230" r="200" fill="${C.blue}" opacity=".28" filter="url(#eb)"/>
  <circle cx="120" cy="420" r="160" fill="${C.orange}" opacity=".12" filter="url(#eb)"/>
  <g class="fu">${logoEl}</g>
  <text x="52" y="160" font-size="13" font-weight="700" letter-spacing="4" fill="${C.gold}" class="fu" style="animation-delay:.1s">A FAMOUS IT SOLUTIONS PRODUCT</text>
  <text x="52" y="206" font-size="34" font-weight="800" fill="#fff" class="fu" style="animation-delay:.2s">Your business website,</text>
  <text x="52" y="248" font-size="34" font-weight="800" fill="url(#eg)" class="fu" style="animation-delay:.3s">live in minutes.</text>
  <text x="52" y="280" font-size="16" fill="${C.muted}" class="fu" style="animation-delay:.4s">The no-code website builder for businesses in Bangladesh.</text>
  <g class="fu" style="animation-delay:.5s">${featEls}</g>
  <g class="fu" style="animation-delay:.6s">
    <rect x="52" y="400" width="214" height="32" rx="16" fill="${C.cyan}" fill-opacity=".08" stroke="${C.cyan}" stroke-opacity=".4"/>
    <text x="159" y="421" text-anchor="middle" font-size="13.5" font-weight="600" fill="#E0F2FE">15 templates · 18 pages each</text>
    <rect x="276" y="400" width="176" height="32" rx="16" fill="${C.gold}" fill-opacity=".12" stroke="${C.gold}" stroke-opacity=".6"/>
    <text x="364" y="421" text-anchor="middle" font-size="13.5" font-weight="700" fill="#F3D58A">Plans from BDT 199/mo</text>
  </g>

  <!-- browser mockup: a site that builds itself -->
  <g filter="url(#es)">
    <rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" rx="14" fill="#0F1B2E" stroke="${C.line}"/>
  </g>
  <circle cx="${BX + 22}" cy="${BY + 22}" r="6" fill="#FF5F57"/><circle cx="${BX + 42}" cy="${BY + 22}" r="6" fill="#FEBC2E"/><circle cx="${BX + 62}" cy="${BY + 22}" r="6" fill="#28C840"/>
  <rect x="${BX + 84}" y="${BY + 10}" width="356" height="24" rx="12" fill="${C.bg0}"/>
  <rect x="${BX + 98}" y="${BY + 20}" width="8" height="7" rx="1.5" fill="${C.green}"/><path d="M${BX + 99.5} ${BY + 20} v-2.5 a2.5 2.5 0 0 1 5 0 v2.5" fill="none" stroke="${C.green}" stroke-width="1.5"/>
  <text x="${BX + 114}" y="${BY + 27}" font-size="12.5" fill="${C.muted}">yourshop.<tspan fill="${C.text}">easydreamweb.com</tspan></text>
  <rect x="${BX + 456}" y="${BY + 9}" width="90" height="26" rx="13" fill="${C.green}">
    <animate attributeName="fill" values="${C.green};${C.green};#5BE58F;${C.green};${C.green}" keyTimes="0;${k(3.4)};${k(3.55)};${k(3.8)};1" dur="${CYC}s" repeatCount="indefinite"/>
  </rect>
  <text x="${BX + 501}" y="${BY + 26.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#04210F">Publish</text>
  <rect x="${vx}" y="${vy}" width="${vw}" height="${BH - 64}" rx="8" fill="#F8FAFC"/>
  <g clip-path="url(#vp)">
    <g opacity="0">${appear(0.4, 0.8, -12)}
      <rect x="${vx}" y="${vy}" width="${vw}" height="40" fill="#fff"/>
      <rect x="${vx + 16}" y="${vy + 13}" width="70" height="14" rx="4" fill="url(#ec0)"/>
      <rect x="${vx + 300}" y="${vy + 17}" width="40" height="7" rx="3.5" fill="#94A3B8"/>
      <rect x="${vx + 350}" y="${vy + 17}" width="40" height="7" rx="3.5" fill="#94A3B8"/>
      <rect x="${vx + 400}" y="${vy + 17}" width="40" height="7" rx="3.5" fill="#94A3B8"/>
      <rect x="${vx + 456}" y="${vy + 10}" width="64" height="20" rx="10" fill="${C.orange}"/>
    </g>
    <g opacity="0">${appear(0.9, 1.4)}
      <rect x="${vx + 16}" y="${vy + 52}" width="${vw - 32}" height="114" rx="12" fill="url(#eh)"/>
      <rect x="${vx + 36}" y="${vy + 74}" width="230" height="16" rx="8" fill="#fff"/>
      <rect x="${vx + 36}" y="${vy + 98}" width="170" height="16" rx="8" fill="#fff" fill-opacity=".9"/>
      <rect x="${vx + 36}" y="${vy + 124}" width="250" height="7" rx="3.5" fill="#fff" fill-opacity=".6"/>
      <rect x="${vx + 36}" y="${vy + 140}" width="88" height="16" rx="8" fill="${C.orange}"/>
      <circle cx="${vx + 430}" cy="${vy + 110}" r="40" fill="#fff" fill-opacity=".18"/>
      <circle cx="${vx + 470}" cy="${vy + 86}" r="18" fill="#fff" fill-opacity=".25"/>
    </g>
    ${cardsEls}
    <g opacity="0">${appear(2.3, 2.6, 10)}
      <rect x="${vx}" y="${vy + 292}" width="${vw}" height="30" fill="#0F172A"/>
      <rect x="${vx + 16}" y="${vy + 304}" width="80" height="6" rx="3" fill="#334155"/>
      <rect x="${vx + 420}" y="${vy + 304}" width="100" height="6" rx="3" fill="#334155"/>
    </g>
  </g>
  <!-- pointer that clicks Publish -->
  <g opacity="0">
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${k(2.5)};${k(2.7)};${k(3.9)};${k(4.2)};1" dur="${CYC}s" repeatCount="indefinite"/>
    <animateTransform attributeName="transform" type="translate" values="0 0;0 0;${BX + 495 - 900} ${BY + 18 - 260};${BX + 495 - 900} ${BY + 18 - 260};${BX + 495 - 900} ${BY + 18 - 260}" keyTimes="0;${k(2.6)};${k(3.35)};${k(3.9)};1" calcMode="spline" keySplines="0 0 1 1;.3 0 .2 1;0 0 1 1;0 0 1 1" dur="${CYC}s" repeatCount="indefinite"/>
    <path d="M900 260 l0 22 l6 -5 l4 9 l4 -2 l-4 -9 l8 0 z" fill="#fff" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
  </g>
  <!-- toast -->
  <g opacity="0">${appear(3.7, 4.1, 16)}
    <rect x="900" y="352" width="246" height="58" rx="12" fill="${C.bg1}" stroke="${C.green}" stroke-opacity=".6"/>
    <circle cx="928" cy="381" r="13" fill="${C.green}"/>
    <path d="M921 381 l5 5 l9 -9" fill="none" stroke="#04210F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="952" y="377" font-size="15" font-weight="700" fill="#fff">Published!</text>
    <text x="952" y="397" font-size="12.5" fill="${C.muted}">Your website is live with SSL</text>
  </g>
${f.close}`;

  return svgDoc({
    w: W, h: H, defs, body, css: `text{font-family:${FONT}}`,
    title: 'EasyDreamWeb — Your business website, live in minutes',
    desc: 'EasyDreamWeb by Famous IT Solutions: a no-code website builder for businesses in Bangladesh with own domain and SSL, bKash, Nagad and card payments, Bangla and English, courier integration, SEO and analytics. 15 templates with 18 pages each. Plans from 199 taka a month.',
  });
}

// ─────────────────────────────── FOOTER ───────────────────────────────
function footer() {
  const W = 1200, H = 230;
  const wave = (y, a) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 2400; x += 600) d += ` Q${x + 150} ${y - a} ${x + 300} ${y} T${x + 600} ${y}`;
    return `${d} V${H} H0 Z`;
  };
  const defs = `
    <linearGradient id="fw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg0}"/></linearGradient>
    <linearGradient id="ft" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${C.amber}"/></linearGradient>`;
  const layer = (y, a, fill, op, dur, rev) => `<path d="${wave(y, a)}" fill="${fill}" fill-opacity="${op}">
    <animateTransform attributeName="transform" type="translate" from="${rev ? -600 : 0} 0" to="${rev ? 0 : -600} 0" dur="${dur}s" repeatCount="indefinite"/></path>`;
  const body = `
  ${layer(70, 22, C.cyan, 0.25, 11, false)}
  ${layer(84, 18, C.blue, 0.45, 8, true)}
  ${layer(100, 14, 'url(#fw)', 1, 13, false)}
  <rect x="0" y="120" width="${W}" height="${H - 120}" fill="${C.bg0}"/>
  <text x="600" y="160" text-anchor="middle" font-size="28" font-weight="800" fill="url(#ft)">Let&apos;s build something famous together.</text>
  <text x="600" y="194" text-anchor="middle" font-size="15" fill="${C.muted}">famousit-solutions.com   ·   hello@famousit-solutions.com   ·   +880 1759-560183</text>
  <text x="600" y="218" text-anchor="middle" font-size="12" letter-spacing="3" fill="${C.dim}">© FAMOUS IT SOLUTIONS · NETRAKONA, BANGLADESH</text>`;
  return svgDoc({
    w: W, h: H, defs, body, css: `text{font-family:${FONT}}`,
    title: 'Let’s build something famous together',
    desc: 'Contact Famous IT Solutions: famousit-solutions.com, hello@famousit-solutions.com, +880 1759-560183',
  });
}

write('hero.svg', hero());
write('divider.svg', divider());
write('about.svg', about());
write('impact.svg', impact());
write('process.svg', processSvg());
write('easydreamweb.svg', easyDreamWeb());
write('footer.svg', footer());
