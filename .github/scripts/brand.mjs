// Shared brand tokens for every SVG in this profile.
// Colours come from famousit-solutions.com (site CSS) and the Famous IT logo.

export const C = {
  bg0: '#050A14',   // site background
  bg1: '#0A1628',
  bg2: '#0D1F35',
  card: '#0B1526',
  line: '#1E2A45',
  cyan: '#00D4FF',  // site accent
  sky: '#38BDF8',
  blue: '#2563EB',
  royal: '#1D4ED8', // logo blue
  orange: '#FF8A00', // logo orange
  amber: '#FFB020',
  gold: '#C9A24B',  // site gold
  green: '#25D366',
  text: '#E6EDF7',
  soft: '#CBD5E1',
  muted: '#94A3B8',
  dim: '#5B6E8F',
};

export const FONT = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'JetBrains Mono', 'Cascadia Code', 'SF Mono', Consolas, Menlo, monospace";

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Deterministic pseudo-random numbers, so regenerated art is identical.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const r2 = (n) => Math.round(n * 100) / 100;

// CSS shared by every file: entrance animations, and respect for reduced motion.
export const BASE_CSS = `
  .fu{animation:fu .9s cubic-bezier(.2,.8,.2,1) both}
  .fi{animation:fi 1s ease both}
  @keyframes fu{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  @keyframes fi{from{opacity:0}to{opacity:1}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

export function svgDoc({ w, h, title, desc, css = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc">
<title id="title">${esc(title)}</title>
<desc id="desc">${esc(desc)}</desc>
<style>${BASE_CSS}${css}</style>
<defs>${defs}</defs>
${body}
</svg>
`;
}

// A dark rounded card that every panel sits on, so it reads well in light and dark GitHub themes.
export function cardFrame(w, h, id = 'frame', rx = 22) {
  return {
    defs: `
    <clipPath id="${id}"><rect width="${w}" height="${h}" rx="${rx}"/></clipPath>
    <linearGradient id="${id}Bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.bg0}"/><stop offset=".6" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg2}"/>
    </linearGradient>
    <linearGradient id="${id}Edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".3" stop-color="${C.cyan}"/>
      <stop offset=".7" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/>
    </linearGradient>`,
    open: `<g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="url(#${id}Bg)"/>`,
    close: `<rect x="0" y="0" width="${w}" height="2" fill="url(#${id}Edge)" opacity=".9"/></g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="none" stroke="${C.line}"/>`,
  };
}
