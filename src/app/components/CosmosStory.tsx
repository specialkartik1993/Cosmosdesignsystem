import { useLayoutEffect, useRef, useId } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { COSMOS_CELLS, COSMOS_MARK, noise } from './CosmosLogo';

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

/* Share of the scroll at which each change happens, matched to the text beside it. */
const GATHER = [0.16, 0.4];
const SMOOTH = [0.44, 0.6];
const PLANET = [0.64, 0.8];

const CELLS = COSMOS_CELLS.map((cell, i) => {
  const start = GATHER[0] + cell.along * 0.1;
  const gone = SMOOTH[0] + Math.max(0, cell.along - 0.6) * 0.4;
  return {
    ...cell,
    fromX: -12 + noise(i) * 46,
    fromY: -11 + noise(i + 200) * 44,
    faint: 0.45 + noise(i + 400) * 0.55,
    move: [start, start + 0.14],
    // Right-hand pixels hand over to the smooth curve as it passes them
    gone: [gone, gone + 0.04],
  };
});

const ease = (v: number) => v * v * (3 - 2 * v);

function Pixel({ cell, progress }: { cell: (typeof CELLS)[number]; progress: MotionValue<number> }) {
  const x = useTransform(progress, cell.move, [cell.fromX, cell.x], { ease });
  const y = useTransform(progress, cell.move, [cell.fromY, cell.y], { ease });
  const opacity = useTransform(progress, [...cell.move, ...cell.gone], [cell.faint, 1, 1, cell.right ? 0 : 1]);
  return <motion.rect width={2.08} height={2.08} style={{ x, y, opacity }} />;
}

function StoryMark({ progress }: { progress: MotionValue<number> }) {
  const id = useId();
  const curve = useTransform(progress, SMOOTH, [0, 1]);
  const planet = useTransform(progress, PLANET, [0, COSMOS_MARK.planet], { ease });
  return (
    <>
      {CELLS.map((cell, i) => (
        <Pixel key={i} cell={cell} progress={progress} />
      ))}
      <mask id={`${id}-curve`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <motion.path d="M12 2A10 10 0 0 1 22 12" fill="none" stroke="#fff" strokeWidth={6} style={{ pathLength: curve }} />
        <motion.path d="M12 22A10 10 0 0 0 22 12" fill="none" stroke="#fff" strokeWidth={6} style={{ pathLength: curve }} />
      </mask>
      <path d={COSMOS_MARK.ring} mask={`url(#${id}-curve)`} />
      <motion.circle cx={12} cy={12} r={planet} />
    </>
  );
}

/** The brand story: scrolling gathers loose pixels into the Cosmos logo, in step with the text. */
export function CosmosStory() {
  const still = useReducedMotion();
  const text = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    container.current = document.querySelector('main');
  }, []);
  const { scrollYProgress } = useScroll({ target: text, container, offset: ['start 0.5', 'end 0.5'] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.0005 });

  return (
    <section aria-labelledby="story" className="dark relative bg-background text-foreground">
      <div className="mx-auto grid max-w-6xl px-6 lg:grid-cols-2 lg:gap-16">
        <div className="sticky top-0 z-10 flex h-[36vh] items-center bg-background lg:h-[calc(100vh-4rem)]">
          <svg
            viewBox="-14 -12 52 48"
            className="h-full w-full text-primary"
            fill="currentColor"
            role="img"
            aria-label="Loose pixels gathering into the Cosmos logo: a C around a planet"
          >
            {still ? (
              <>
                <path d={COSMOS_MARK.ring} />
                <circle cx={12} cy={12} r={COSMOS_MARK.planet} />
              </>
            ) : (
              <StoryMark progress={progress} />
            )}
          </svg>
        </div>
        <div ref={text} className="pb-[10vh] pt-10 lg:pb-[22vh] lg:pt-[20vh]">
          <h2 id="story" className="sr-only">Our story</h2>
          {BEATS.map((beat) => (
            <div
              key={beat.title}
              className="flex min-h-[34vh] flex-col justify-center lg:min-h-[50vh]"
            >
              <h3 className="text-2xl tracking-tight sm:text-3xl" style={{ fontWeight: 700 }}>{beat.title}</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">{beat.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
