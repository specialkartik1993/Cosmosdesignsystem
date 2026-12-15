import type { ColorPalette, PaletteColor, TypographyCombo } from './DesignThemeContext';

/* ═══════════════════════════════════════════════════════════════
   2027 TREND DATA
   Curated colour themes and font pairings. Palettes are generated
   from a base hue so every scale is consistent; the 500 shade of each
   primary is darkened until white text on it passes WCAG AA (4.5:1).
   ═══════════════════════════════════════════════════════════════ */

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h =
    max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return [h, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const to = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** Contrast ratio of white text on `hex`. */
export function contrastOnWhite(hex: string): number {
  return 1.05 / (luminance(hex) + 0.05);
}

function darkenForWhiteText(hex: string): string {
  const [h, s, l0] = hexToHsl(hex);
  let l = l0;
  let out = hex;
  while (contrastOnWhite(out) < 4.5 && l > 0.1) {
    l -= 0.01;
    out = hslToHex(h, s, l);
  }
  return out;
}

/** Builds a 50–900 scale around `base` (used as the 500 step). */
function scale(name: string, base: string, opts: { forceContrast?: boolean } = {}): { name: string; colors: PaletteColor[] } {
  const b = opts.forceContrast ? darkenForWhiteText(base) : base;
  const [h, s, l] = hexToHsl(b);
  const mixUp = (t: number) => clamp(l + (0.97 - l) * t);
  const mixDown = (t: number) => clamp(l * (1 - t), 0.05);
  const shades: [string, string][] = [
    ['50', hslToHex(h, clamp(s * 0.9), 0.96)],
    ['100', hslToHex(h, clamp(s * 0.9), mixUp(0.86))],
    ['200', hslToHex(h, clamp(s * 0.85), mixUp(0.7))],
    ['300', hslToHex(h, clamp(s * 0.75), mixUp(0.5))],
    ['400', hslToHex(h, clamp(s * 0.85), mixUp(0.25))],
    ['500', b],
    ['600', hslToHex(h, s, mixDown(0.14))],
    ['700', hslToHex(h, s, mixDown(0.28))],
    ['800', hslToHex(h, s, mixDown(0.42))],
    ['900', hslToHex(h, s, mixDown(0.56))],
  ];
  return { name, colors: shades.map(([shade, hex]) => ({ shade, hex })) };
}

function make(
  id: string,
  name: string,
  description: string,
  primary: [string, string],
  accent: [string, string],
  neutral: [string, string],
): ColorPalette {
  const p = scale(`Primary (${primary[0]})`, primary[1], { forceContrast: true });
  const a = scale(`Accent (${accent[0]})`, accent[1]);
  const n = scale(`Neutral (${neutral[0]})`, neutral[1]);
  return {
    id,
    name,
    brand: '2027 Trends',
    description,
    primary: p.colors[5].hex,
    accent: a.colors[5].hex,
    scales: [p, a, n],
  };
}

export const palettes2027: ColorPalette[] = [
  make('cocoa-clay', 'Cocoa Clay', 'Earthy mocha and terracotta. The warm, grounded look that follows the "quiet luxury" trend into product UI.', ['Cocoa', '#8a5a44'], ['Clay', '#c9805a'], ['Warm Stone', '#8a8178']),
  make('digital-lavender', 'Digital Lavender', 'Soft, calming violet with a cool periwinkle accent. Friendly without feeling childish.', ['Lavender', '#7253d9'], ['Periwinkle', '#8fa0f5'], ['Cool Gray', '#7c7f95']),
  make('aurora-mint', 'Aurora Mint', 'Fresh green-teal with an electric sky accent. Reads as clean, healthy and trustworthy.', ['Mint', '#0f9a77'], ['Sky', '#38bdf8'], ['Blue Slate', '#6b7f86']),
  make('solar-flare', 'Solar Flare', 'High-energy orange and amber. For products that want to feel fast, bold and optimistic.', ['Flare', '#e0531f'], ['Amber', '#f2b01e'], ['Sand', '#8b8378']),
  make('deep-ocean', 'Deep Ocean', 'Saturated marine blue with an aqua highlight. Calm authority for finance, data and ops tools.', ['Ocean', '#0e6ba8'], ['Aqua', '#22c7dc'], ['Navy Slate', '#64748b']),
  make('matcha-sage', 'Matcha Sage', 'Muted green with a lime spark. A natural, wellness-adjacent palette with an organic feel.', ['Matcha', '#5a7d3a'], ['Lime', '#b8d43f'], ['Olive Gray', '#7d8473']),
  make('berry-neon', 'Berry Neon', 'Electric fuchsia paired with coral. Expressive and youthful, made for creative and consumer brands.', ['Fuchsia', '#c026d3'], ['Coral', '#fb7185'], ['Plum Zinc', '#80758a']),
  make('ink-gold', 'Ink & Gold', 'Deep indigo ink with a brass accent. Editorial and premium without being flashy.', ['Ink', '#24357f'], ['Brass', '#d4a017'], ['Ink Gray', '#6b7090']),
  make('rosewood', 'Rosewood', 'Dusty rose with a blush accent. Soft, modern and human, a counterpoint to cold tech blues.', ['Rosewood', '#b4465c'], ['Blush', '#f2a7b5'], ['Rose Gray', '#8a7f83']),
];

export const typographyCombos2027: TypographyCombo[] = [
  {
    id: 'geist',
    name: 'Geist Sans + Geist Mono',
    category: '2027 Modern',
    description: 'A precise, neutral grotesque built for interfaces, with a matching monospace. Sharp at small sizes and ideal for developer tooling.',
    heading: "'Geist Sans'", headingFallback: 'sans-serif',
    body: "'Geist Sans'", bodyFallback: 'sans-serif',
    mono: "'Geist Mono'", monoFallback: 'monospace',
    usedBy: ['Dashboards', 'Dev tools', 'Docs'],
    headingWeights: [500, 600, 700], bodyWeights: [400, 500],
  },
  {
    id: 'bricolage-onest',
    name: 'Bricolage Grotesque + Onest',
    category: '2027 Expressive',
    description: 'Quirky, characterful headlines over a calm, highly readable body face. Gives a product personality without hurting legibility.',
    heading: "'Bricolage Grotesque'", headingFallback: 'sans-serif',
    body: "'Onest'", bodyFallback: 'sans-serif',
    mono: "'Spline Sans Mono'", monoFallback: 'monospace',
    usedBy: ['Marketing sites', 'Startups', 'Creative tools'],
    headingWeights: [500, 600, 700, 800], bodyWeights: [400, 500, 600],
  },
  {
    id: 'instrument',
    name: 'Instrument Serif + Instrument Sans',
    category: '2027 Editorial',
    description: 'A condensed display serif for headlines with a clean humanist sans for reading. The editorial look that is spreading through modern landing pages.',
    heading: "'Instrument Serif'", headingFallback: 'serif',
    body: "'Instrument Sans'", bodyFallback: 'sans-serif',
    mono: "'DM Mono'", monoFallback: 'monospace',
    usedBy: ['Landing pages', 'Portfolios', 'Publications'],
    headingWeights: [400], bodyWeights: [400, 500, 600],
  },
  {
    id: 'fraunces-figtree',
    name: 'Fraunces + Figtree',
    category: '2027 Warm',
    description: 'A soft, wonky old-style serif with a friendly geometric sans. Approachable and human for consumer, wellness and community products.',
    heading: "'Fraunces'", headingFallback: 'serif',
    body: "'Figtree'", bodyFallback: 'sans-serif',
    mono: "'DM Mono'", monoFallback: 'monospace',
    usedBy: ['Consumer apps', 'Wellness', 'Community'],
    headingWeights: [500, 600, 700], bodyWeights: [400, 500, 600],
  },
  {
    id: 'schibsted-newsreader',
    name: 'Schibsted Grotesk + Newsreader',
    category: '2027 Editorial',
    description: 'A sturdy news-style grotesque for headings with a screen-optimised text serif for long reads. Built for content-heavy products.',
    heading: "'Schibsted Grotesk'", headingFallback: 'sans-serif',
    body: "'Newsreader'", bodyFallback: 'serif',
    mono: "'Geist Mono'", monoFallback: 'monospace',
    usedBy: ['Blogs', 'Knowledge bases', 'Newsrooms'],
    headingWeights: [600, 700, 800], bodyWeights: [400, 500],
  },
  {
    id: 'reddisplay-albert',
    name: 'Red Hat Display + Albert Sans',
    category: '2027 Brand',
    description: 'A confident geometric display face with a neutral, slightly condensed sans. Strong brand presence with comfortable reading.',
    heading: "'Red Hat Display'", headingFallback: 'sans-serif',
    body: "'Albert Sans'", bodyFallback: 'sans-serif',
    mono: "'Spline Sans Mono'", monoFallback: 'monospace',
    usedBy: ['SaaS', 'Brand sites', 'Fintech'],
    headingWeights: [600, 700, 800], bodyWeights: [400, 500, 600],
  },
  {
    id: 'onest-geistmono',
    name: 'Onest + Geist Mono',
    category: '2027 Modern',
    description: 'A clear, modern sans for everything with Geist Mono for code and data. Compact and technical without feeling cold.',
    heading: "'Onest'", headingFallback: 'sans-serif',
    body: "'Onest'", bodyFallback: 'sans-serif',
    mono: "'Geist Mono'", monoFallback: 'monospace',
    usedBy: ['Analytics', 'Admin panels', 'APIs'],
    headingWeights: [500, 600, 700], bodyWeights: [400, 500],
  },
];
