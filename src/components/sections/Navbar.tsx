import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { FilumActionButton, FilumBrandLockup, IntroPhase } from '../ui/Primitives';
import { EASE_CINEMATIC, MagneticButton } from '../ui/MotionPrimitives';

const LEFT_LINKS = [
  { label: 'Preview', href: '#console' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Safety', href: '#safety' },
];

const RIGHT_LINKS = [
  { label: 'Setup', href: '#setup' },
  { label: 'Start', href: '#cta' },
];

const ALL_LINKS = [...LEFT_LINKS, ...RIGHT_LINKS];

interface NavbarProps {
  introPhase: IntroPhase;
  skipIntro?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ introPhase, skipIntro = false }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [introGeometry] = useState(() => {
    if (typeof window === 'undefined') {
      return { offsetY: 320, scale: 1.9 };
    }
    const isMobile = window.innerWidth < 768;
    return {
      offsetY: Math.max(170, Math.round(window.innerHeight * 0.46 - 36)),
      scale: isMobile ? 1.55 : 2.1,
    };
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isDocked = introPhase === 'dock' || introPhase === 'ready';
  const showChrome = introPhase === 'ready';

  return (
    <header className="sticky top-0 z-40 h-[72px] w-full overflow-visible">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      {/* Sticky Frosted Glass Backdrop (borderless at top, deepens softly on scroll) */}
      <motion.div
        initial={skipIntro ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: showChrome ? 1 : 0 }}
        transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-[background-color,box-shadow] duration-300 ${
          scrolled
            ? 'bg-[#0f0f0f]/78 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.9)] backdrop-blur-xl'
            : 'bg-transparent backdrop-blur-0'
        }`}
      />

      <nav
        aria-label="Primary navigation"
        className="relative mx-auto grid h-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-6"
      >
        {/* Left Navigation Group (flanks centered Filum lockup) */}
        <div className="flex items-center justify-start">
          <div className="hidden items-center gap-5 md:flex lg:gap-7">
            {LEFT_LINKS.map((link, i) => (
              <motion.a
                key={link.label}
                href={link.href}
                initial={skipIntro ? { opacity: 1, x: 0 } : { opacity: 0, x: 14 }}
                animate={showChrome ? { opacity: 1, x: 0 } : { opacity: 0, x: 14 }}
                transition={
                  skipIntro
                    ? { duration: 0 }
                    : {
                        duration: 0.6,
                        delay: showChrome ? 0.06 + (LEFT_LINKS.length - 1 - i) * 0.06 : 0,
                        ease: EASE_CINEMATIC,
                      }
                }
                className="text-sm font-medium text-white/70 transition-colors hover:text-white"
              >
                {link.label}
              </motion.a>
            ))}
          </div>
        </div>

        {/* Center Brand Lockup: Pops dead-center -> reveals wordmark -> glides up into sticky navbar */}
        <motion.div
          initial={
            skipIntro
              ? { y: 0, scale: 1 }
              : { y: introGeometry.offsetY, scale: introGeometry.scale }
          }
          animate={
            isDocked
              ? { y: 0, scale: 1 }
              : { y: introGeometry.offsetY, scale: introGeometry.scale }
          }
          transition={
            skipIntro
              ? { duration: 0 }
              : { duration: 0.82, ease: EASE_CINEMATIC }
          }
          style={{ transformOrigin: 'center center' }}
          className="relative z-20 flex items-center justify-center"
        >
          <a
            href="#top"
            aria-label="Filum home"
            className="inline-flex items-center justify-center rounded-md py-1 focus-visible:outline-offset-4"
          >
            <FilumBrandLockup phase={introPhase} skipIntro={skipIntro} />
          </a>
        </motion.div>

        {/* Right Navigation Group + CTA (Desktop) & Menu Button (Mobile) */}
        <div className="flex items-center justify-end">
          <div className="hidden items-center gap-4 md:flex lg:gap-6">
            {RIGHT_LINKS.map((link, i) => (
              <motion.a
                key={link.label}
                href={link.href}
                initial={skipIntro ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
                animate={showChrome ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
                transition={
                  skipIntro
                    ? { duration: 0 }
                    : { duration: 0.6, delay: showChrome ? 0.06 + i * 0.06 : 0, ease: EASE_CINEMATIC }
                }
                className="text-sm font-medium text-white/70 transition-colors hover:text-white"
              >
                {link.label}
              </motion.a>
            ))}

            <motion.div
              initial={skipIntro ? { opacity: 1, scale: 1, x: 0 } : { opacity: 0, scale: 0.94, x: -12 }}
              animate={
                showChrome
                  ? { opacity: 1, scale: 1, x: 0 }
                  : { opacity: 0, scale: 0.94, x: -12 }
              }
              transition={
                skipIntro
                  ? { duration: 0 }
                  : { duration: 0.62, delay: showChrome ? 0.18 : 0, ease: EASE_CINEMATIC }
              }
            >
              <MagneticButton strength={0.26} maxOffset={9}>
                <FilumActionButton label="Get Filum" href="#setup" compact />
              </MagneticButton>
            </motion.div>
          </div>

          <motion.button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            initial={skipIntro ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: showChrome ? 1 : 0 }}
            transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white md:hidden cursor-pointer"
          >
            {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </motion.button>
        </div>
      </nav>

      {/* Mobile Sticky Dropdown Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
            className="absolute inset-x-0 top-full z-40 px-4 pt-2 md:hidden"
          >
            <div className="rounded-2xl border border-white/12 bg-[#141020]/95 p-4 shadow-2xl backdrop-blur-2xl">
              <div className="flex flex-col gap-1.5">
                {ALL_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="pt-2" onClick={() => setOpen(false)}>
                  <FilumActionButton label="Get Filum" href="#setup" full />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
