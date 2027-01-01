import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from './ui/utils';

/*
 * "Open world": a C that turns from pixels (left) into a smooth curve (right), around a planet.
 * Small square parts build a complete world. Drawn on a 12 x 12 pixel grid, so multiples of
 * 12px render with crisp steps. The same paths are used by the files in public/logos.
 */
export const COSMOS_MARK = {
  box: 24,
  ring: 'M18.93 8 22.39 6A12 12 0 0 0 12 0H8V2H4V4H2V8H0V16H2V20H4V22H8V24H12A12 12 0 0 0 22.39 18L18.93 16A8 8 0 0 1 12 20H8V18H6V16H4V8H6V6H8V4H12A8 8 0 0 1 18.93 8Z',
  planet: 4,
};

/* Redrawn with fewer, larger pixels on an 8 x 8 grid, for 20px and below. */
const MARK_SMALL = {
  box: 16,
  ring: 'M11.46 6 14.93 4A8 8 0 0 0 8 0H4V2H2V4H0V12H2V14H4V16H8A8 8 0 0 0 14.93 12L11.46 10A4 4 0 0 1 8 12H6V10H4V6H6V4H8A4 4 0 0 1 11.46 6Z',
  planet: 2,
};

/* Pixels of the mark on its 12 x 12 grid, per quadrant row: outer width and hole width. */
const OUTER = [6, 6, 5, 5, 4, 2];
const HOLE = [4, 4, 3, 2, 0, 0];

/** Stable pseudo-random number from 0 to 1, so scattered pixels never jump between renders. */
export const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

export const COSMOS_CELLS = [-1, 1].flatMap((sx) =>
  [-1, 1].flatMap((sy) =>
    OUTER.flatMap((width, row) =>
      Array.from({ length: width }, (_, col) => ({ row, col }))
        .filter(({ col: c }) => c >= HOLE[row])
        // The opening of the C
        .filter(({ col: c }) => sx < 0 || (row + 0.5) / (c + 0.5) > 0.577)
        .map(({ col: c }) => ({
          right: sx > 0,
          // Distance along the C: 0 at the left edge, 0.6 at the top and bottom, 1 at the opening
          along: (Math.PI - Math.abs(Math.atan2(row + 0.5, (sx > 0 ? 1 : -1) * (c + 0.5)))) / ((Math.PI * 5) / 6),
          x: 12 + (sx > 0 ? c * 2 : -(c + 1) * 2),
          y: 12 + (sy > 0 ? row * 2 : -(row + 1) * 2),
        })),
    ),
  ),
);

/* Left half only: these pixels stay pixels in the finished mark. */
const PIXELS = COSMOS_CELLS.filter((cell) => !cell.right).map((cell, i) => ({
  ...cell,
  fromX: noise(i + 31) * 22,
  fromY: noise(i + 87) * 22,
}));

const SETTLE = [0.22, 1, 0.36, 1] as const;
const GLIDE = [0.45, 0, 0.15, 1] as const;

interface CosmosLogoMarkProps {
  className?: string;
  size?: number;
  /**
   * Builds the mark when it scrolls into view: pixels gather, the curve grows, the planet lands.
   * `true` then lets the planet breathe; `"once"` stops after the build. Above 20px only, and
   * static when the user prefers reduced motion.
   */
  animated?: boolean | 'once';
  /** Seconds the build takes. */
  duration?: number;
  /** Seconds to wait before building, for example while a loading screen clears. */
  delay?: number;
}

/** Cosmos Design System brand mark. Takes its colour from `currentColor`. */
export const CosmosLogoMark = React.forwardRef<SVGSVGElement, CosmosLogoMarkProps>(
  ({ className = '', size = 24, animated = false, duration = 2.6, delay = 0 }, ref) => {
    const id = useId();
    const reduceMotion = useReducedMotion();
    const small = size <= 20;
    const { box, ring, planet } = small ? MARK_SMALL : COSMOS_MARK;
    const c = box / 2;
    const svg = { viewBox: `0 0 ${box} ${box}`, fill: 'currentColor', className, width: size, height: size, 'aria-hidden': true };

    if (!animated || small || reduceMotion) {
      return (
        <svg ref={ref} {...svg}>
          <path d={ring} />
          <circle cx={c} cy={c} r={planet} />
        </svg>
      );
    }

    // One wave runs around the C: pixels settle behind it, the curve grows out of them, the planet follows.
    const at = (start: number, length: number, ease: typeof SETTLE | typeof GLIDE) => ({
      delay: delay + start * duration,
      duration: length * duration,
      ease,
    });
    const curve = { off: { pathLength: 0 }, on: { pathLength: 1, transition: at(0.54, 0.36, GLIDE) } };
    return (
      <motion.svg ref={ref} {...svg} initial="off" whileInView="on" viewport={{ once: true }}>
        {/* The whole cloud turns as it gathers, like a small galaxy */}
        <motion.g
          style={{ transformBox: 'view-box', transformOrigin: '50% 50%' }}
          variants={{ off: { rotate: -110 }, on: { rotate: 0, transition: at(0, 0.68, SETTLE) } }}
        >
          {PIXELS.map((cell, i) => (
            <motion.rect
              key={i}
              width={2.06}
              height={2.06}
              variants={{
                off: { x: cell.fromX, y: cell.fromY, scale: 0.2, opacity: 0 },
                on: {
                  x: cell.x,
                  y: cell.y,
                  scale: 1,
                  opacity: 1,
                  transition: {
                    ...at(cell.along * 0.25, 0.48, GLIDE),
                    opacity: at(cell.along * 0.15, 0.25, GLIDE),
                  },
                },
              }}
            />
          ))}
        </motion.g>
        <mask id={`${id}-curve`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <motion.path d="M12 2A10 10 0 0 1 22 12" fill="none" stroke="#fff" strokeWidth={6} variants={curve} />
          <motion.path d="M12 22A10 10 0 0 0 22 12" fill="none" stroke="#fff" strokeWidth={6} variants={curve} />
        </mask>
        <path d={ring} mask={`url(#${id}-curve)`} />
        {/* The finished shape, to close hairline seams between pixels */}
        <motion.path d={ring} variants={{ off: { opacity: 0 }, on: { opacity: 1, transition: at(0.85, 0.15, GLIDE) } }} />
        <motion.g
          variants={{ off: { scale: 0, opacity: 0 }, on: { scale: 1, opacity: 1, transition: at(0.6, 0.4, SETTLE) } }}
        >
          <motion.circle
            cx={c}
            cy={c}
            r={planet}
            animate={animated === 'once' ? undefined : { scale: [1, 0.84, 1] }}
            transition={{ delay: delay + duration + 0.6, duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>
      </motion.svg>
    );
  }
);

CosmosLogoMark.displayName = 'CosmosLogoMark';

/** The mark on its app tile. Follows the active theme's primary colour. */
export function CosmosLogoTile({
  size = 36,
  animated,
  duration,
  delay,
  className,
}: {
  size?: number;
  animated?: CosmosLogoMarkProps['animated'];
  duration?: number;
  delay?: number;
  className?: string;
}) {
  // Keep the mark on its pixel grid
  const mark = size < 24 ? 12 : size < 32 ? 16 : Math.round((size * 0.62) / 6) * 6;
  return (
    <div
      className={cn('flex flex-shrink-0 items-center justify-center bg-primary text-primary-foreground', className)}
      style={{ width: size, height: size, borderRadius: size * 0.25 }}
    >
      <CosmosLogoMark size={mark} animated={animated} duration={duration} delay={delay} />
    </div>
  );
}

/**
 * Full Cosmos brand lockup — logo mark + wordmark.
 */
export function CosmosWordmark({
  size = 'default',
  showSubtitle = true,
}: {
  size?: 'sm' | 'default' | 'lg';
  showSubtitle?: boolean;
}) {
  const markSizes = { sm: 28, default: 36, lg: 48 };
  const titleSizes = { sm: '14px', default: '16px', lg: '22px' };
  const subSizes = { sm: '9px', default: '10px', lg: '12px' };

  // Each hover replays the build
  const [plays, setPlays] = useState(0);

  return (
    <div className="flex items-center gap-3" onMouseEnter={() => setPlays((n) => n + 1)}>
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-shrink-0">
        <CosmosLogoTile key={plays} size={markSizes[size]} animated={plays > 0 && 'once'} duration={1.6} />
      </motion.div>
      <div>
        <span
          className="tracking-tight group-hover:text-primary transition-colors block"
          style={{ fontSize: titleSizes[size], fontWeight: 700, lineHeight: 1.2 }}
        >
          Cosmos
        </span>
        {showSubtitle && (
          <span
            className="text-muted-foreground block tracking-widest uppercase"
            style={{ fontSize: subSizes[size], lineHeight: 1.2, marginTop: 1 }}
          >
            Design System
          </span>
        )}
      </div>
    </div>
  );
}
