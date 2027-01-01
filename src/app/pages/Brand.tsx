import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Download, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { CopyButton } from '../components/ui/copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { COSMOS_MARK, CosmosLogoMark } from '../components/CosmosLogo';
import registry from '../../../packages/cosmos-react/registry.json';

const componentCount = registry.components.length;

/* ------------------------------------------------------------------ */
/*  Story: four beats that assemble the logo                           */
/* ------------------------------------------------------------------ */

const BEATS = [
  {
    title: 'Only particles',
    body: 'In the beginning, there were only particles. Tiny. Simple. Nothing much on their own.',
  },
  {
    title: 'The same few laws',
    body: 'But they all followed the same few laws, and so they came together. Particles became atoms. Atoms became stars. Stars became galaxies.',
  },
  {
    title: 'Small parts, one whole',
    body: 'Nothing was designed twice. The same small parts, following the same laws, made everything we can see. Cosmos builds products the same way.',
  },
  {
    title: 'Endless worlds',
    body: 'Now people are not the only ones building. AI agents can create with the same parts, under the same laws. Every galaxy started small. Yours can too.',
  },
];

/* Pixels of the mark on its 12 x 12 grid, per quadrant row: outer width and hole width. */
const OUTER = [6, 6, 5, 5, 4, 2];
const HOLE = [4, 4, 3, 2, 0, 0];

const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

const CELLS = [-1, 1].flatMap((sx) =>
  [-1, 1].flatMap((sy) =>
    OUTER.flatMap((width, row) =>
      Array.from({ length: width }, (_, col) => ({ row, col }))
        .filter(({ col: c }) => c >= HOLE[row])
        // The opening of the C
        .filter(({ col: c }) => sx < 0 || (row + 0.5) / (c + 0.5) > 0.577)
        .map(({ col: c }) => ({
          right: sx > 0,
          x: 12 + (sx > 0 ? c * 2 : -(c + 1) * 2),
          y: 12 + (sy > 0 ? row * 2 : -(row + 1) * 2),
        })),
    ),
  ),
).map((cell, i) => ({ ...cell, fromX: -12 + noise(i) * 46, fromY: -11 + noise(i + 200) * 44 }));

function StoryMark({ step }: { step: number }) {
  const still = useReducedMotion();
  const fade = { duration: still ? 0 : 0.5 };
  return (
    <svg
      viewBox="-14 -12 52 48"
      className="h-full w-full text-primary"
      fill="currentColor"
      role="img"
      aria-label={`The Cosmos logo, stage ${step + 1} of 4: ${BEATS[step].title}`}
    >
      {CELLS.map((cell, i) => (
        <motion.rect
          key={i}
          width={2.08}
          height={2.08}
          initial={false}
          animate={{
            x: step ? cell.x : cell.fromX,
            y: step ? cell.y : cell.fromY,
            opacity: step === 0 ? 0.45 + noise(i + 400) * 0.55 : step === 1 ? 1 : 0,
          }}
          transition={still ? { duration: 0 } : { type: 'spring', stiffness: 60, damping: 15, delay: noise(i + 600) * 0.25, opacity: { duration: 0.35 } }}
        />
      ))}
      <motion.path d={COSMOS_MARK.ring} initial={false} animate={{ opacity: step >= 2 ? 1 : 0 }} transition={fade} />
      <motion.circle
        cx={12}
        cy={12}
        initial={false}
        animate={{ r: step >= 3 ? COSMOS_MARK.planet : 0 }}
        transition={still ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 16 }}
      />
    </svg>
  );
}

function Story() {
  const [step, setStep] = useState(0);
  return (
    <section aria-labelledby="story" className="dark relative bg-background text-foreground">
      <div className="mx-auto grid max-w-6xl px-6 lg:grid-cols-2 lg:gap-16">
        <div className="sticky top-0 z-10 flex h-[38vh] items-center bg-background lg:h-[calc(100vh-4rem)]">
          <StoryMark step={step} />
        </div>
        <div className="pb-[12vh] pt-10 lg:pb-[28vh] lg:pt-[18vh]">
          <h2 id="story" className="sr-only">Our story</h2>
          {BEATS.map((beat, i) => (
            <motion.div
              key={beat.title}
              onViewportEnter={() => setStep(i)}
              viewport={{ margin: '-55% 0px -35% 0px' }}
              className="flex min-h-[38vh] flex-col justify-center lg:min-h-[58vh]"
            >
              <h3 className="text-2xl tracking-tight sm:text-3xl" style={{ fontWeight: 700 }}>{beat.title}</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">{beat.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const UNIVERSE = [
  { term: 'Forces', role: 'Hold everything together', cosmos: 'Design tokens', detail: 'Colour, type, spacing and motion', size: 2 },
  { term: 'Particles', role: 'The smallest parts', cosmos: 'Atoms', detail: 'Buttons, inputs, badges', size: 6 },
  { term: 'Stars', role: 'Form when particles gather', cosmos: 'Molecules', detail: 'Cards, dialogs, tabs', size: 12 },
  { term: 'Galaxies', role: 'Stars moving as one', cosmos: 'Organisms', detail: 'Tables, navigation, forms', size: 20 },
  { term: 'Worlds', role: 'Where life happens', cosmos: 'Products', detail: 'What you build with Cosmos', size: 30 },
];

const PROMISES = [
  { title: 'Same laws everywhere', body: `${componentCount} components share one set of design tokens. Change a token and everything follows.` },
  { title: 'Endless worlds', body: 'Ten colour themes, light and dark, or your own. Free under the MIT licence.' },
  { title: 'Open to every explorer', body: 'People and AI agents build with the same parts, through React, the MCP server and the A2UI catalog.' },
];

const DOWNLOADS = [
  { name: 'Logo for light backgrounds', file: 'cosmos-logo-light.svg', dark: false },
  { name: 'Logo for dark backgrounds', file: 'cosmos-logo-dark.svg', dark: true },
  { name: 'App tile', file: 'cosmos-tile.svg', dark: false },
  { name: 'Single colour mark', file: 'cosmos-mark-mono.svg', dark: false },
];

const MISUSE = [
  { label: 'Rotate it', style: { transform: 'rotate(90deg)' } },
  { label: 'Stretch it', style: { transform: 'scaleX(1.5)' } },
  { label: 'Fade it', style: { opacity: 0.25 } },
  { label: 'Outline it', style: { fill: 'none', stroke: 'currentColor', strokeWidth: 0.7 } },
];

const COLOURS = [
  { name: 'Indigo', hex: '#5558e3', ink: '#ffffff', use: 'The logo and main actions on light backgrounds' },
  { name: 'Starlight', hex: '#818cf8', ink: '#0a0a0f', use: 'The logo and main actions on dark backgrounds' },
  { name: 'Deep space', hex: '#0a0a0f', ink: '#ffffff', use: 'Dark backgrounds' },
  { name: 'White', hex: '#ffffff', ink: '#0a0a0f', use: 'Light backgrounds and the mark on a tile' },
];

const VOICE = [
  { say: `${componentCount} components that follow the same rules.`, avoid: 'Blast off into a galaxy of stellar components!' },
  { say: 'Every galaxy started small.', avoid: 'Out-of-this-world UI at warp speed!' },
  { say: 'Buttons trigger actions.', avoid: 'Buttons are the particles of your interface cosmos.' },
];

const LINES = [
  { use: 'Tagline', text: 'From particles to galaxies.' },
  { use: 'Campaigns', text: 'Design System. Not just pixels.' },
  { use: 'Developers', text: 'Small parts. Shared laws. Endless worlds.' },
  { use: 'AI', text: 'One universe for people and agents.' },
  { use: 'One sentence', text: 'Cosmos is an open-source React design system that gives people and AI agents the same small parts to build whole products.' },
  { use: 'Call to action', text: 'Build your world.' },
];

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-border py-16 first:border-t-0">
      <h2 id={id} className="text-2xl tracking-tight sm:text-3xl" style={{ fontWeight: 700 }}>{title}</h2>
      <p className="mb-10 mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{intro}</p>
      {children}
    </section>
  );
}

/** The mark on its pixel grid, inside its clear space of one planet. */
function Construction() {
  const lines = Array.from({ length: 13 }, (_, i) => i * 2);
  return (
    <svg viewBox="-9 -9 42 42" className="w-full max-w-sm text-primary" role="img" aria-label="The mark on a 12 by 12 pixel grid, with clear space as wide as the planet on every side">
      <rect x={-8} y={-8} width={40} height={40} fill="none" className="stroke-primary" strokeWidth={0.15} strokeDasharray="0.8 0.6" />
      {[[-4, 12], [28, 12], [12, -4], [12, 28]].map(([cx, cy]) => (
        <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={4} fill="none" className="stroke-primary" strokeWidth={0.15} />
      ))}
      <path d={COSMOS_MARK.ring} fill="currentColor" />
      <circle cx={12} cy={12} r={COSMOS_MARK.planet} fill="currentColor" />
      {lines.map((v) => (
        <path key={v} d={`M${v} 0V24M0 ${v}H24`} className="stroke-muted-foreground" strokeOpacity={0.45} strokeWidth={0.08} />
      ))}
    </svg>
  );
}

export function Brand() {
  return (
    <div>
      <header className="dark bg-background text-foreground">
        <div className="mx-auto max-w-6xl px-6 pb-6 pt-20 sm:pt-28">
          <h1 className="max-w-4xl text-[clamp(2.5rem,7vw,5.25rem)] tracking-tight" style={{ fontWeight: 800, lineHeight: 1.02 }}>
            From particles to galaxies
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            The universe is the greatest design system ever made. A few particles and a few forces make everything there is. This is the Cosmos brand, and how to use it.
          </p>
        </div>
      </header>

      <Story />

      <div className="mx-auto max-w-6xl px-6 py-8">
        <Section id="universe" title="The universe, mapped to Cosmos" intro="Forces hold it all together, and each level after that is made from smaller ones. Use these names when you explain how the system fits together.">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>In the universe</TableHead>
                <TableHead>In Cosmos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {UNIVERSE.map((row) => (
                <TableRow key={row.term}>
                  <TableCell className="whitespace-normal py-4">
                    <div className="flex items-center gap-4">
                      <span aria-hidden="true" className="flex w-8 flex-shrink-0 justify-center">
                        <span className="block rounded-full bg-primary" style={{ width: row.size, height: row.size }} />
                      </span>
                      <span>
                        <span className="block text-base" style={{ fontWeight: 600 }}>{row.term}</span>
                        <span className="block text-sm text-muted-foreground">{row.role}</span>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-normal py-4">
                    <span className="block text-base" style={{ fontWeight: 600 }}>{row.cosmos}</span>
                    <span className="block text-sm text-muted-foreground">{row.detail}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
            The people and AI agents who build with Cosmos are its <strong className="text-foreground">explorers</strong>.
          </p>
        </Section>

        <Section id="promises" title="What we promise" intro="Three things that are always true. If a page or a post does not support one of them, leave it out.">
          <dl className="grid gap-10 md:grid-cols-3">
            {PROMISES.map((p) => (
              <div key={p.title}>
                <dt className="text-lg" style={{ fontWeight: 600 }}>{p.title}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">{p.body}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="logo" title="The logo" intro="Pixels on the left become a smooth curve on the right, around a planet. Small parts make a world, and the opening invites anyone in.">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Construction />
            <dl className="space-y-6">
              {[
                ['The pixels are particles', 'Raw parts, drawn on a 12 by 12 grid.'],
                ['The curve is gravity', 'It pulls the parts into one orbit.'],
                ['The planet is your world', 'The product you build. Keep clear space as wide as the planet on every side.'],
                ['The opening is an invitation', 'Cosmos is open source, and always has room for more.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <dt style={{ fontWeight: 600 }}>{t}</dt>
                  <dd className="mt-1 text-muted-foreground">{d}</dd>
                </div>
              ))}
            </dl>
          </div>

          <h3 className="mb-2 mt-16 text-lg" style={{ fontWeight: 600 }}>Sizes</h3>
          <p className="mb-6 max-w-2xl text-muted-foreground">At 20px and below, the logo switches to a simpler drawing with larger pixels. Never go below 12px.</p>
          <ul className="flex flex-wrap items-end gap-8">
            {[96, 48, 24, 16, 12].map((size) => (
              <li key={size} className="flex flex-col items-center gap-3">
                <CosmosLogoMark size={size} className="text-primary" />
                <span className="text-sm text-muted-foreground">{size}px</span>
              </li>
            ))}
          </ul>

          <h3 className="mb-6 mt-16 text-lg" style={{ fontWeight: 600 }}>Downloads</h3>
          <ul className="grid gap-6 sm:grid-cols-2">
            {DOWNLOADS.map((d) => (
              <li key={d.file}>
                <div className="flex h-44 items-center justify-center rounded-xl border border-border" style={{ background: d.dark ? '#0a0a0f' : '#ffffff' }}>
                  <img src={`/logos/${d.file}`} alt="" className="h-14" />
                </div>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-sm" style={{ fontWeight: 500 }}>{d.name}</span>
                  <Button asChild variant="outline" size="sm">
                    <a href={`/logos/${d.file}`} download aria-label={`Download ${d.name}, SVG`}>
                      <Download aria-hidden="true" /> SVG
                    </a>
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <h3 className="mb-6 mt-16 text-lg" style={{ fontWeight: 600 }}>Please do not</h3>
          <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {MISUSE.map((m) => (
              <li key={m.label}>
                <div aria-hidden="true" className="flex h-32 items-center justify-center rounded-xl border border-border text-foreground">
                  <span style={{ transform: m.style.transform, opacity: m.style.opacity }}>
                    <svg viewBox="-1 -1 26 26" width={56} height={56} fill={m.style.fill ?? 'currentColor'} stroke={m.style.stroke} strokeWidth={m.style.strokeWidth}>
                      <path d={COSMOS_MARK.ring} />
                      <circle cx={12} cy={12} r={COSMOS_MARK.planet} />
                    </svg>
                  </span>
                </div>
                <p className="mt-3 flex items-center gap-2 text-sm">
                  <X aria-hidden="true" className="h-4 w-4 text-destructive" /> {m.label}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="colours" title="Colours" intro="Two indigos, deep space and white. Inside a product, the app tile takes the active theme's main colour.">
          <ul className="grid overflow-hidden rounded-xl border border-border sm:grid-cols-2 lg:grid-cols-4">
            {COLOURS.map((c) => (
              <li key={c.hex} className="flex min-h-56 flex-col justify-between p-5" style={{ background: c.hex, color: c.ink }}>
                <div>
                  <p className="text-lg" style={{ fontWeight: 600 }}>{c.name}</p>
                  <p className="mt-1 text-sm">{c.use}</p>
                </div>
                <div className="flex items-center justify-between">
                  <code className="text-sm">{c.hex}</code>
                  <CopyButton value={c.hex} aria-label={`Copy ${c.name}, ${c.hex}`} className="text-inherit hover:bg-transparent hover:text-inherit hover:opacity-70" />
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="voice" title="Voice" intro="Wonder in the headlines, plain words in the docs. Let space set the mood, not the vocabulary.">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Say</TableHead>
                <TableHead>Avoid</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {VOICE.map((v) => (
                <TableRow key={v.say}>
                  <TableCell className="w-1/2 whitespace-normal py-4 align-top text-base">
                    <span className="flex gap-3"><Check aria-hidden="true" className="mt-1 h-4 w-4 flex-shrink-0 text-primary" />{v.say}</span>
                  </TableCell>
                  <TableCell className="w-1/2 whitespace-normal py-4 align-top text-base text-muted-foreground">
                    <span className="flex gap-3"><X aria-hidden="true" className="mt-1 h-4 w-4 flex-shrink-0 text-destructive" />{v.avoid}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>

        <Section id="lines" title="Lines to use" intro="Copy these as they are, so Cosmos sounds the same everywhere.">
          <dl className="divide-y divide-border">
            {LINES.map((l) => (
              <div key={l.use} className="grid items-center gap-x-6 gap-y-1 py-4 sm:grid-cols-[9rem_1fr]">
                <dt className="text-sm text-muted-foreground">{l.use}</dt>
                <dd className="flex items-center justify-between gap-4 text-lg" style={{ fontWeight: 500 }}>
                  {l.text}
                  <CopyButton value={l.text} aria-label={`Copy the ${l.use.toLowerCase()} line`} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
    </div>
  );
}
