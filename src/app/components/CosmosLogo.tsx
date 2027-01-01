import React, { useId } from 'react';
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

interface CosmosLogoMarkProps {
  className?: string;
  size?: number;
  /** Builds the mark once on mount: pixels first, then the curve, then the planet. */
  animated?: boolean;
}

/** Cosmos Design System brand mark. Takes its colour from `currentColor`. */
export const CosmosLogoMark = React.forwardRef<SVGSVGElement, CosmosLogoMarkProps>(
  ({ className = '', size = 24, animated = false }, ref) => {
    const id = useId();
    const reduceMotion = useReducedMotion();
    const { box, ring, planet } = size <= 20 ? MARK_SMALL : COSMOS_MARK;
    const c = box / 2;
    const build = animated && !reduceMotion;
    const r = (c + planet * 2) / 2;
    const reveal = {
      fill: 'none',
      stroke: '#fff',
      strokeWidth: c,
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: 1.1, delay: 0.2, ease: [0.65, 0, 0.35, 1] as const },
    };

    return (
      <svg
        ref={ref}
        viewBox={`0 0 ${box} ${box}`}
        fill="currentColor"
        className={className}
        width={size}
        height={size}
        aria-hidden="true"
      >
        {build ? (
          <>
            <mask id={`${id}-reveal`} maskUnits="userSpaceOnUse" x="0" y="0" width={box} height={box}>
              <motion.path d={`M${c - r} ${c + 0.5}A${r} ${r} 0 0 1 ${c + r} ${c}`} {...reveal} />
              <motion.path d={`M${c - r} ${c - 0.5}A${r} ${r} 0 0 0 ${c + r} ${c}`} {...reveal} />
            </mask>
            <path d={ring} mask={`url(#${id}-reveal)`} />
            <motion.circle
              cx={c}
              cy={c}
              initial={{ r: 0 }}
              animate={{ r: planet }}
              transition={{ delay: 1, type: 'spring', stiffness: 260, damping: 16 }}
            />
          </>
        ) : (
          <>
            <path d={ring} />
            <circle cx={c} cy={c} r={planet} />
          </>
        )}
      </svg>
    );
  }
);

CosmosLogoMark.displayName = 'CosmosLogoMark';

/** The mark on its app tile. Follows the active theme's primary colour. */
export function CosmosLogoTile({
  size = 36,
  animated,
  className,
}: {
  size?: number;
  animated?: boolean;
  className?: string;
}) {
  // Keep the mark on its pixel grid
  const mark = size < 24 ? 12 : size < 32 ? 16 : Math.round((size * 0.62) / 6) * 6;
  return (
    <div
      className={cn('flex flex-shrink-0 items-center justify-center bg-primary text-primary-foreground', className)}
      style={{ width: size, height: size, borderRadius: size * 0.25 }}
    >
      <CosmosLogoMark size={mark} animated={animated} />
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

  return (
    <div className="flex items-center gap-3">
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-shrink-0">
        <CosmosLogoTile size={markSizes[size]} />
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
