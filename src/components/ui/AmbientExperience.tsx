import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { EASE_CINEMATIC, MagneticButton } from './MotionPrimitives';

/**
 * Single-pass hardware-cached ambient violet light field using strictly:
 * #0f0f0f -> #261a45 -> #3b286b -> #6544b7.
 * Uses smooth multi-stop radial gradients instead of expensive animated CSS blur-[160px] passes,
 * keeping idle GPU load near 0% on mid/low-end laptops and phones.
 */
export const AmbientBackground: React.FC = React.memo(() => (
  <div
    className="pointer-events-none fixed inset-0 z-0"
    style={{
      contain: 'strict',
      backgroundColor: '#0f0f0f',
      backgroundImage: [
        'radial-gradient(62% 48% at 50% 4%, rgba(101, 68, 183, 0.36) 0%, rgba(59, 40, 107, 0.24) 36%, rgba(38, 26, 69, 0.12) 64%, rgba(15, 15, 15, 0) 100%)',
        'radial-gradient(46% 42% at 88% 36%, rgba(101, 68, 183, 0.22) 0%, rgba(59, 40, 107, 0.16) 44%, rgba(38, 26, 69, 0.08) 72%, rgba(15, 15, 15, 0) 100%)',
        'radial-gradient(48% 44% at 10% 66%, rgba(59, 40, 107, 0.26) 0%, rgba(38, 26, 69, 0.18) 48%, rgba(15, 15, 15, 0) 100%)',
        'radial-gradient(64% 40% at 50% 100%, rgba(101, 68, 183, 0.2) 0%, rgba(59, 40, 107, 0.14) 45%, rgba(15, 15, 15, 0) 100%)',
        'linear-gradient(180deg, #0f0f0f 0%, #141020 50%, #0f0f0f 100%)',
      ].join(', '),
    }}
    aria-hidden="true"
  />
));

AmbientBackground.displayName = 'AmbientBackground';

/**
 * Compositor-only GPU Cursor Spotlight:
 * Moves a pre-rendered 480x480 radial glow strictly via CSS transform (ZERO fullscreen CSS repaints).
 * Automatically skipped on touch devices, reduced-motion, or low-core hardware.
 */
export const CursorSpotlight: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);
  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 28, mass: 0.45 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return;

    setEnabled(true);

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      mouseX.set(e.clientX - 240);
      mouseY.set(e.clientY - 240);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
    };
    const handleLeave = () => {
      if (visibleRef.current) {
        visibleRef.current = false;
        setVisible(false);
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [prefersReduced, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <m.div
      aria-hidden="true"
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.3 }}
      className="pointer-events-none fixed top-0 left-0 z-[2] h-[480px] w-[480px] rounded-full will-change-transform"
      style={{
        x: smoothX,
        y: smoothY,
        contain: 'strict',
        background:
          'radial-gradient(circle, rgba(101, 68, 183, 0.2) 0%, rgba(59, 40, 107, 0.11) 38%, rgba(38, 26, 69, 0.04) 64%, rgba(15, 15, 15, 0) 76%)',
      }}
    />
  );
};

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [role="switch"], input, textarea, select, label';

/**
 * Custom desktop cursor powered by the pre-baked zero-filter /cursor-asset.png (294 bytes),
 * anchored cleanly at pixel tip (5, 2) with cached hover target detection.
 */
export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const visibleRef = useRef(false);
  const hoveringRef = useRef(false);
  const lastTargetRef = useRef<EventTarget | null>(null);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const haloX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.3 });
  const haloY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.3 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    setEnabled(true);
    document.documentElement.classList.add('filum-custom-cursor');

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      // Only traverse DOM closest() when pointer enters a new target node
      if (e.target !== lastTargetRef.current) {
        lastTargetRef.current = e.target;
        const isInteractive = Boolean((e.target as HTMLElement | null)?.closest(INTERACTIVE_SELECTOR));
        if (isInteractive !== hoveringRef.current) {
          hoveringRef.current = isInteractive;
          setHovering(isInteractive);
        }
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => {
      visibleRef.current = false;
      hoveringRef.current = false;
      lastTargetRef.current = null;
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
      <m.div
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
        transition={{ duration: 0.18, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed top-0 left-0 z-[9998] h-9 w-9 rounded-full border border-[#6544b7]/70 bg-[#6544b7]/15 will-change-transform"
      />

      <m.div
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
        transition={{ duration: 0.12, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
      >
        <img
          src="/cursor-asset.png"
          alt=""
          width={24}
          height={24}
          decoding="async"
          draggable={false}
          className="block h-6 w-6 select-none"
        />
      </m.div>
    </>
  );
};

/**
 * Floating Magnetic Back-to-Top button anchored at bottom-right.
 */
export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let shown = false;
    const onScroll = () => {
      const next = window.scrollY > 420;
      if (next !== shown) {
        shown = next;
        setVisible(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const lenis = (window as Window & { __filumLenis?: { scrollTo: (t: number, opts?: { duration?: number }) => void } }).__filumLenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.25 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.9 }}
          transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
          className="fixed right-6 bottom-6 z-40"
        >
          <MagneticButton strength={0.3} maxOffset={10}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#1a132c]/92 text-white shadow-[0_12px_28px_-10px_rgba(101,68,183,0.6)] transition-colors hover:border-[#6544b7] hover:bg-[#261a45] active:scale-95 cursor-pointer"
            >
              <ArrowUp
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </MagneticButton>
        </m.div>
      )}
    </AnimatePresence>
  );
};
