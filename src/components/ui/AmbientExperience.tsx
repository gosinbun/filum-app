import React, { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { EASE_CINEMATIC, MagneticButton } from './MotionPrimitives';

/**
 * Multi-layered soft blurred ambient light background strictly using:
 * #0f0f0f (base dark) -> #261a45 (deep violet) -> #3b286b (mid violet) -> #6544b7 (bright ambient glow).
 */
export const AmbientBackground: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0f0f0f]"
      aria-hidden="true"
    >
      {/* Subtle vertical atmospheric base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 50% -5%, rgba(38, 26, 69, 0.72) 0%, rgba(15, 15, 15, 0) 68%), linear-gradient(180deg, #0f0f0f 0%, #140f21 48%, #0f0f0f 100%)',
        }}
      />

      {/* Primary crown violet glow (#6544b7 -> #3b286b -> #261a45) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: ['-3%', '3%', '-2%', '-3%'],
                y: ['-2%', '3%', '-1%', '-2%'],
                scale: [1, 1.06, 0.98, 1],
              }
        }
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 left-1/2 h-[640px] w-[960px] -translate-x-1/2 rounded-full blur-[150px]"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(101, 68, 183, 0.44) 0%, rgba(59, 40, 107, 0.36) 42%, rgba(38, 26, 69, 0.24) 70%, rgba(15, 15, 15, 0) 100%)',
        }}
      />

      {/* Secondary right twilight plume (#3b286b -> #261a45) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: ['2%', '-4%', '2%'],
                y: ['0%', '5%', '0%'],
                scale: [1, 1.08, 1],
              }
        }
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[28%] -right-40 h-[560px] w-[620px] rounded-full blur-[160px]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(101, 68, 183, 0.30) 0%, rgba(59, 40, 107, 0.34) 45%, rgba(38, 26, 69, 0.22) 75%, rgba(15, 15, 15, 0) 100%)',
        }}
      />

      {/* Tertiary left mid-depth ambient haze (#261a45 -> #6544b7) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: ['-2%', '4%', '-2%'],
                y: ['2%', '-4%', '2%'],
                scale: [0.98, 1.06, 0.98],
              }
        }
        transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[55%] -left-44 h-[580px] w-[640px] rounded-full blur-[165px]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(59, 40, 107, 0.38) 0%, rgba(38, 26, 69, 0.36) 52%, rgba(15, 15, 15, 0) 100%)',
        }}
      />

      {/* Lower ambient violet basin */}
      <div
        className="absolute -bottom-44 left-1/2 h-[540px] w-[920px] -translate-x-1/2 rounded-full blur-[160px]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(101, 68, 183, 0.26) 0%, rgba(59, 40, 107, 0.28) 46%, rgba(38, 26, 69, 0.22) 74%, rgba(15, 15, 15, 0) 100%)',
        }}
      />

      {/* Ultra-subtle atmospheric vignette to keep dark edges smooth and band-free */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 100% 85% at 50% 50%, transparent 45%, rgba(15, 15, 15, 0.52) 100%)',
        }}
      />
    </div>
  );
};

/**
 * Smooth violet ambient cursor spotlight following pointer on fine-pointer desktop devices.
 */
export const CursorSpotlight: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);
  const smoothX = useSpring(mouseX, { stiffness: 170, damping: 28, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 170, damping: 28, mass: 0.5 });

  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(101, 68, 183, 0.24) 0%, rgba(59, 40, 107, 0.14) 36%, rgba(38, 26, 69, 0.06) 62%, transparent 78%)`;

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;
    setEnabled(true);

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [prefersReduced, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.35 }}
      className="pointer-events-none fixed inset-0 z-[2]"
      style={{ background: spotlightBg }}
    />
  );
};

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [role="switch"], input, textarea, select, label';

/**
 * Custom desktop cursor powered by the user's exact 24x24 cursor asset (/cursor-asset.png),
 * aligned precisely to its pointer tip at pixel (5, 2) with crisp contrast across dark and light surfaces.
 */
export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const haloX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.35 });
  const haloY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.35 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    setEnabled(true);
    document.documentElement.classList.add('filum-custom-cursor');

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      setHovering(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => {
      setVisible(false);
      setHovering(false);
      setPressed(false);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('filum-custom-cursor');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [cursorX, cursorY]);

  if (!enabled) return null;

  return (
    <>
      {/* Subtle violet ring halo trailing the cursor tip on interactive elements */}
      <motion.div
        aria-hidden="true"
        style={{
          x: haloX,
          y: haloY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible && hovering ? 1 : 0,
          scale: pressed ? 0.82 : hovering ? 1 : 0.6,
        }}
        transition={{ duration: 0.2, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed top-0 left-0 z-[9998] h-9 w-9 rounded-full border border-[#6544b7]/70 bg-[#6544b7]/15 backdrop-blur-[1px]"
      />

      {/* Exact user cursor asset anchored at tip (5px, 2px) */}
      <motion.div
        aria-hidden="true"
        style={{
          x: cursorX,
          y: cursorY,
          translateX: '-5px',
          translateY: '-2px',
          transformOrigin: '5px 2px',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.88 : hovering ? 1.14 : 1,
        }}
        transition={{ duration: 0.14, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed top-0 left-0 z-[9999]"
      >
        <img
          src="/cursor-asset.png"
          alt=""
          width={24}
          height={24}
          draggable={false}
          className="block h-6 w-6 select-none"
          style={{
            filter:
              'invert(1) drop-shadow(0 0 1.4px rgba(15, 15, 15, 0.96)) drop-shadow(0 3px 10px rgba(101, 68, 183, 0.65))',
          }}
        />
      </motion.div>
    </>
  );
};

/**
 * Floating Magnetic Back-to-Top button anchored at bottom-right.
 */
export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.88 }}
          transition={{ duration: 0.34, ease: EASE_CINEMATIC }}
          className="fixed right-6 bottom-6 z-40"
        >
          <MagneticButton strength={0.34} maxOffset={12}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#1a132c]/85 text-white shadow-[0_14px_34px_-10px_rgba(101,68,183,0.65)] backdrop-blur-xl transition-colors hover:border-[#6544b7] hover:bg-[#261a45] active:scale-95 cursor-pointer"
            >
              <ArrowUp
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </MagneticButton>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
