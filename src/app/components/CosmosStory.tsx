import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { COSMOS_MARK } from './CosmosLogo';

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

/** The brand story: as each part scrolls into view, loose pixels assemble into the Cosmos logo. */
export function CosmosStory() {
  const [step, setStep] = useState(0);
  return (
    <section aria-labelledby="story" className="dark relative bg-background text-foreground">
      <div className="mx-auto grid max-w-6xl px-6 lg:grid-cols-2 lg:gap-16">
        <div className="sticky top-0 z-10 flex h-[36vh] items-center bg-background lg:h-[calc(100vh-4rem)]">
          <StoryMark step={step} />
        </div>
        <div className="pb-[10vh] pt-10 lg:pb-[22vh] lg:pt-[20vh]">
          <h2 id="story" className="sr-only">Our story</h2>
          {BEATS.map((beat, i) => (
            <motion.div
              key={beat.title}
              onViewportEnter={() => setStep(i)}
              viewport={{ margin: '-55% 0px -35% 0px' }}
              className="flex min-h-[34vh] flex-col justify-center lg:min-h-[50vh]"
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
