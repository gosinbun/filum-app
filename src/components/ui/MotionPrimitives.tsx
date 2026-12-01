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
 * Scroll-driven depth-of-field blur transition between sections:
 * Sections softly blur out as you leave them and come into focus out of a soft blur
 * as you enter the next section, before inner scroll-reveal sweeps complete.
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

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    mass: 0.4,
  });

  const filter = useTransform(smoothProgress, (p) => {
    if (prefersReduced) return 'none';
    let blurPx = 0;
    if (blurIn && p < 0.2) {
      const t = 1 - Math.max(0, p) / 0.2;
      blurPx = Math.max(blurPx, t * t * 11);
    }
    if (blurOut && p > 0.8) {
      const t = (Math.min(1, p) - 0.8) / 0.2;
      blurPx = Math.max(blurPx, t * t * 9);
    }
    return blurPx < 0.2 ? 'none' : `blur(${blurPx.toFixed(2)}px)`;
  });

  const opacity = useTransform(smoothProgress, (p) => {
    if (prefersReduced) return 1;
    let alpha = 1;
    if (blurIn && p < 0.18) {
      alpha = Math.min(alpha, 0.35 + (Math.max(0, p) / 0.18) * 0.65);
    }
    if (blurOut && p > 0.82) {
      alpha = Math.min(alpha, 1 - ((Math.min(1, p) - 0.82) / 0.18) * 0.52);
    }
    return alpha;
  });

  const y = useTransform(smoothProgress, (p) => {
    if (prefersReduced) return 0;
    if (blurIn && p < 0.18) {
      return (1 - Math.max(0, p) / 0.18) * 24;
    }
    if (blurOut && p > 0.82) {
      return -((Math.min(1, p) - 0.82) / 0.18) * 16;
    }
    return 0;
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

      <motion.div
        style={prefersReduced ? undefined : { filter, opacity, y }}
      >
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
