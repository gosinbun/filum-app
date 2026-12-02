import React, { useRef } from 'react';
import {
  m,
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
  duration = 0.78,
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
      <m.span
        initial={hidden}
        animate={isVisible ? visible : hidden}
        transition={{ duration, delay: isVisible ? delay : 0, ease: EASE_CINEMATIC }}
        className="block"
        style={style}
      >
        {children}
      </m.span>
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
 * Compositor-only scroll/mount reveal (transform + opacity only).
 */
export const GlassReveal: React.FC<GlassRevealProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.72,
  y = 24,
  active,
}) => {
  const hidden = { opacity: 0, y, scale: 0.985 };
  const visible = { opacity: 1, y: 0, scale: 1 };

  if (active !== undefined) {
    return (
      <m.div
        initial={hidden}
        animate={active ? visible : hidden}
        transition={{ duration, delay: active ? delay : 0, ease: EASE_CINEMATIC }}
        className={className}
      >
        {children}
      </m.div>
    );
  }

  return (
    <m.div
      initial={hidden}
      whileInView={visible}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration, delay, ease: EASE_CINEMATIC }}
      className={className}
    >
      {children}
    </m.div>
  );
};

interface SectionTransitionProps {
  children: React.ReactNode;
  className?: string;
  blurIn?: boolean;
  blurOut?: boolean;
  showMistBridge?: boolean;
  defer?: boolean;
}

/**
 * Compositor-only smooth transition between sections:
 * Animates strictly GPU opacity + translateY across viewport edges (zero full-section filter:blur rasterization),
 * paired with a zero-blur static radial mist bridge so mid/low-end devices stay locked at 60fps.
 */
export const SectionTransition: React.FC<SectionTransitionProps> = ({
  children,
  className = '',
  blurIn = true,
  blurOut = true,
  showMistBridge = true,
  defer = false,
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

  const opacity = useTransform([enterRaw, exitRaw], ([en, ex]: number[]) => {
    if (prefersReduced) return 1;
    const inAlpha = blurIn ? 0.35 + Math.max(0, Math.min(1, en)) * 0.65 : 1;
    const outAlpha = blurOut ? 1 - Math.max(0, Math.min(1, ex)) * 0.5 : 1;
    return Math.min(inAlpha, outAlpha);
  });

  const y = useTransform([enterRaw, exitRaw], ([en, ex]: number[]) => {
    if (prefersReduced) return 0;
    const inY = blurIn ? (1 - Math.max(0, Math.min(1, en))) * 18 : 0;
    const outY = blurOut ? -Math.max(0, Math.min(1, ex)) * 12 : 0;
    return inY + outY;
  });

  return (
    <div ref={ref} className={`relative ${defer ? 'section-defer' : ''} ${className}`}>
      {showMistBridge && (
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto -mb-10 h-24 w-full max-w-4xl"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(101, 68, 183, 0.12) 0%, rgba(59, 40, 107, 0.06) 45%, rgba(15, 15, 15, 0) 100%)',
          }}
        />
      )}

      <m.div style={prefersReduced ? undefined : { opacity, y }}>
        {children}
      </m.div>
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
 * Tactile magnetic hover wrapper using GPU spring transforms on fine-pointer devices.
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
    <m.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      className={`inline-flex ${className}`}
    >
      {children}
    </m.div>
  );
};
