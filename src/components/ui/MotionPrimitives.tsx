import React, { useRef } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 'some' as const,
};

interface SweepRevealProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  duration?: number;
  y?: number;
  /** When provided, reveals immediately once true (for Hero beat coordination) instead of scroll in-view */
  active?: boolean;
  direction?: 'left' | 'up' | 'center';
}

const CLIP_HIDDEN = {
  left: 'inset(-16% 100% -20% 0%)',
  up: 'inset(100% -4% -20% -4%)',
  center: 'inset(-8% 50% -8% 50%)',
} as const;

const CLIP_VISIBLE = 'inset(-16% -6% -20% -6%)';

/**
 * Masked sweep reveal inspired by cinematic studio intros (clip-path wipe + gentle settle).
 * Observes an unclipped outer span so IntersectionObserver always fires reliably across browsers,
 * and uses span elements so it remains valid HTML inside h1/h2 headings.
 */
export const SweepReveal: React.FC<SweepRevealProps> = ({
  children,
  className = '',
  style,
  delay = 0,
  duration = 0.82,
  y = 14,
  active,
  direction = 'left',
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, REVEAL_VIEWPORT);
  const isVisible = active !== undefined ? active : inView;

  const hidden = {
    opacity: 0,
    y,
    clipPath: CLIP_HIDDEN[direction],
  };

  const visible = {
    opacity: 1,
    y: 0,
    clipPath: CLIP_VISIBLE,
  };

  return (
    <span ref={ref} className={`block ${className}`}>
      <motion.span
        initial={hidden}
        animate={isVisible ? visible : hidden}
        transition={{ duration, delay: isVisible ? delay : 0, ease: EASE_CINEMATIC }}
        className="block"
        style={style}
      >
        {children}
      </motion.span>
    </span>
  );
};

interface GlassRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  active?: boolean;
}

/**
 * Scroll/mount reveal safe for backdrop-filter liquid-glass cards (transform + opacity only).
 */
export const GlassReveal: React.FC<GlassRevealProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.78,
  y = 28,
  active,
}) => {
  const hidden = { opacity: 0, y, scale: 0.985 };
  const visible = { opacity: 1, y: 0, scale: 1 };

  if (active !== undefined) {
    return (
      <motion.div
        initial={hidden}
        animate={active ? visible : hidden}
        transition={{ duration, delay: active ? delay : 0, ease: EASE_CINEMATIC }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={hidden}
      whileInView={visible}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration, delay, ease: EASE_CINEMATIC }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SectionTransitionProps {
  children: React.ReactNode;
  className?: string;
  /** Disable entrance blur for the very first hero section so above-the-fold stays razor-sharp at scrollY=0 */
  blurIn?: boolean;
  /** Disable exit blur for the final footer section */
  blurOut?: boolean;
  /** Render soft violet mist bridge above section seam */
  showMistBridge?: boolean;
}

/**
 * Viewport-edge depth-of-field blur transition between sections:
 * Uses separate entrance (bottom 26% edge) and exit (top 26% edge) scroll observers so a section
 * is ALWAYS razor-sharp (filter: none, opacity: 1) while in the active reading zone, regardless of height.
 */
export const SectionTransition: React.FC<SectionTransitionProps> = ({
  children,
  className = '',
  blurIn = true,
  blurOut = true,
  showMistBridge = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress: enterRaw } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.72'],
  });

  const { scrollYProgress: exitRaw } = useScroll({
    target: ref,
    offset: ['end 0.28', 'end start'],
  });

  const enter = useSpring(enterRaw, { stiffness: 200, damping: 32, mass: 0.3 });
  const exit = useSpring(exitRaw, { stiffness: 200, damping: 32, mass: 0.3 });

  const filter = useTransform([enter, exit], ([en, ex]: number[]) => {
    if (prefersReduced) return 'none';
    const inBlur = blurIn ? Math.pow(1 - Math.max(0, Math.min(1, en)), 2) * 9 : 0;
    const outBlur = blurOut ? Math.pow(Math.max(0, Math.min(1, ex)), 2) * 8 : 0;
    const px = Math.max(inBlur, outBlur);
    return px < 0.25 ? 'none' : `blur(${px.toFixed(2)}px)`;
  });

  const opacity = useTransform([enter, exit], ([en, ex]: number[]) => {
    if (prefersReduced) return 1;
    const inAlpha = blurIn ? 0.38 + Math.max(0, Math.min(1, en)) * 0.62 : 1;
    const outAlpha = blurOut ? 1 - Math.max(0, Math.min(1, ex)) * 0.5 : 1;
    return Math.min(inAlpha, outAlpha);
  });

  const y = useTransform([enter, exit], ([en, ex]: number[]) => {
    if (prefersReduced) return 0;
    const inY = blurIn ? (1 - Math.max(0, Math.min(1, en))) * 18 : 0;
    const outY = blurOut ? -Math.max(0, Math.min(1, ex)) * 12 : 0;
    return inY + outY;
  });

  return (
    <div ref={ref} className={`relative ${className}`}>
      {showMistBridge && (
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto -mb-10 h-20 w-full max-w-4xl rounded-full blur-[64px]"
          style={{
            background:
              'radial-gradient(ellipse 65% 100% at 50% 50%, rgba(101, 68, 183, 0.16) 0%, rgba(59, 40, 107, 0.10) 48%, transparent 100%)',
          }}
        />
      )}

      <motion.div style={prefersReduced ? undefined : { filter, opacity, y }}>
        {children}
      </motion.div>
    </div>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
}

/**
 * Tactile magnetic hover wrapper that smoothly attracts buttons toward the pointer
 * on desktop fine-pointer devices and springs cleanly back to rest on leave.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.28,
  maxOffset = 12,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;

    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;

    x.set(Math.max(-maxOffset, Math.min(maxOffset, dx)));
    y.set(Math.max(-maxOffset, Math.min(maxOffset, dy)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
};
