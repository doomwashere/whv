import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  MotionValue,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
} from 'lucide-react';

export interface SkiperProjectItem {
  id: string;
  name: string;
  status: 'Ongoing' | 'Completed';
  category: string;
  corridor: string;
  tag: string;
  metrics: string;
  description: string;
  image: string;
}

/* ═══════════════════════════════════════════════════════════════════════════
   0. @skiper-ui/skiper10 — DOUBLE STAIRS PRELOADER (Preloader_004)
      Deterministic 3-phase animation ('entering' -> 'splitting' -> 'done')
      so it NEVER gets stuck or blocks pointer events on the page.
      Starting black text: "WHITE HORSE VENTURES"
   ═══════════════════════════════════════════════════════════════════════════ */
const STAIR_COUNT = 10;

export const Skiper10Preloader: React.FC<{ brandText?: string }> = ({ brandText = 'WHITE HORSE VENTURES' }) => {
  const [phase, setPhase] = useState<'entering' | 'splitting' | 'done'>('entering');

  useEffect(() => {
    const splitTimer = window.setTimeout(() => {
      setPhase('splitting');
    }, 1350);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 2350);

    return () => {
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') {
    return null;
  }

  const isSplitting = phase === 'splitting';
  const words = (brandText || 'WHITE HORSE VENTURES').trim().split(/\s+/);
  const stairs = Array.from({ length: STAIR_COUNT });

  return (
    <div
      className="fixed inset-0 z-[120] pointer-events-none flex items-center justify-center overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Centered Starting Black Text: WHITE HORSE VENTURES */}
      <div className="relative z-20 w-full flex flex-col items-center justify-center px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={
            isSplitting
              ? { opacity: 0, y: -20, transition: { duration: 0.28, ease: [0.76, 0, 0.24, 1] } }
              : { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } }
          }
          className="mb-3 inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#d4af37]/50 bg-white/95 shadow-xs"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#c59b27]" />
          <span className="font-mono-label text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#9a7211] font-semibold">
            Bengaluru • Est. 15+ Years
          </span>
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-4 gap-y-1 overflow-hidden py-1.5">
          {words.map((word, index) => (
            <span key={word} className="inline-block overflow-hidden">
              <motion.span
                initial={{ y: '110%' }}
                animate={
                  isSplitting
                    ? {
                        y: '-115%',
                        transition: {
                          duration: 0.38,
                          delay: index * 0.04,
                          ease: [0.76, 0, 0.24, 1],
                        },
                      }
                    : {
                        y: '0%',
                        transition: {
                          duration: 0.48,
                          delay: index * 0.07,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }
                }
                className="inline-block font-heading font-bold text-[26px] sm:text-[46px] md:text-[58px] lg:text-[68px] tracking-[-0.03em] text-[#111111] leading-none"
              >
                {word}
              </motion.span>
            </span>
          ))}
        </div>

        {/* Gold Progress Line */}
        <motion.div
          initial={{ scaleX: 0, opacity: 1 }}
          animate={
            isSplitting
              ? { opacity: 0, transition: { duration: 0.2 } }
              : {
                  scaleX: 1,
                  opacity: 1,
                  transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.1 },
                }
          }
          className="mt-4 h-[2px] w-40 sm:w-56 origin-left rounded-full bg-gradient-to-r from-[#d4af37] via-[#9a7211] to-[#d4af37]"
        />
      </div>

      {/* Top Row of Stairs (Slides UP when splitting) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-1/2 w-full">
        {stairs.map((_, index) => (
          <motion.div
            key={`top-stair-${index}`}
            initial={{ y: '0%' }}
            animate={{
              y: isSplitting ? '-100%' : '0%',
            }}
            transition={{
              duration: 0.58,
              delay: isSplitting ? 0.035 * index : 0,
              ease: [0.76, 0, 0.24, 1],
            }}
            className="h-full flex-1 bg-[#fbf8f1] border-r border-b border-[#d4af37]/25"
          />
        ))}
      </div>

      {/* Bottom Row of Stairs (Slides DOWN when splitting) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-1/2 w-full">
        {stairs.map((_, index) => (
          <motion.div
            key={`bottom-stair-${index}`}
            initial={{ y: '0%' }}
            animate={{
              y: isSplitting ? '100%' : '0%',
            }}
            transition={{
              duration: 0.58,
              delay: isSplitting ? 0.035 * index : 0,
              ease: [0.76, 0, 0.24, 1],
            }}
            className="h-full flex-1 bg-[#fbf8f1] border-r border-t border-[#d4af37]/25"
          />
        ))}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   1. @skiper-ui/skiper58 — CENTER-STAGGERED KINETIC TEXT ROLL
   ═══════════════════════════════════════════════════════════════════════════ */
const STAGGER = 0.024;

export const SkiperTextRoll: React.FC<{
  children: string;
  className?: string;
  center?: boolean;
}> = ({ children, className = '', center = true }) => {
  const chars = children.split('');
  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className={`relative inline-block overflow-hidden align-bottom ${className}`}
      style={{ lineHeight: 1.15 }}
    >
      <span className="inline-block">
        {chars.map((char, i) => {
          const delay = center
            ? STAGGER * Math.abs(i - (chars.length - 1) / 2)
            : STAGGER * i;
          return (
            <motion.span
              key={`t-${i}`}
              variants={{ initial: { y: 0 }, hovered: { y: '-105%' } }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1], delay }}
              className="inline-block"
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          );
        })}
      </span>
      <span className="absolute inset-0 inline-block text-[#9a7211]" aria-hidden="true">
        {chars.map((char, i) => {
          const delay = center
            ? STAGGER * Math.abs(i - (chars.length - 1) / 2)
            : STAGGER * i;
          return (
            <motion.span
              key={`b-${i}`}
              variants={{ initial: { y: '105%' }, hovered: { y: 0 } }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1], delay }}
              className="inline-block"
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          );
        })}
      </span>
    </motion.span>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   2. @skiper-ui/skiper6 — MINIMAL HOVER SHOWCASE (PILLARS & EXPERTISE)
   ═══════════════════════════════════════════════════════════════════════════ */
const SKIPER6_ITEMS = [
  {
    id: '01',
    title: 'Project Mandates',
    tag: 'Exclusive Developer Sales',
    summary: 'End-to-end mandate execution, velocity strategy & on-site closing teams.',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: '02',
    title: 'Luxury Residential',
    tag: 'Villas, Plots & Sky Homes',
    summary: 'Curated residential developments across North, East & South Bengaluru.',
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: '03',
    title: 'Commercial Assets',
    tag: 'Grade-A Office & Retail',
    summary: 'High-yield commercial spaces and pre-leased investment opportunities.',
    image:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: '04',
    title: '100% Title Diligence',
    tag: 'RERA & Legal Clarity',
    summary: 'Strict developer verification so every transaction is transparent and secure.',
    image:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: '05',
    title: 'Growth Advisory',
    tag: '15+ Years Market Pedigree',
    summary: 'Data-backed capital appreciation guidance across emerging corridors.',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: '06',
    title: 'Client Concierge',
    tag: 'Site Visits to Registration',
    summary: 'Dedicated advisory from private walkthroughs to home-loan closure.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85',
  },
];

export const Skiper6HoverShowcase: React.FC<{
  items?: Array<{ id: string; title: string; tag: string; summary: string; image: string }>;
  onSelectService: (title: string) => void;
}> = ({ items, onSelectService }) => {
  const displayItems = items && items.length > 0 ? items : SKIPER6_ITEMS;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const active = displayItems[activeIndex] || displayItems[0];

  return (
    <section id="expertise" className="py-8 sm:py-14 px-3.5 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        <div className="mobbin-card p-5 sm:p-8 lg:p-10">
          {/* Minimal Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-5 sm:mb-7">
            <div>
              <div className="flux-kicker mb-1.5 sm:mb-2">EXPERTISE &amp; PILLARS</div>
              <h2 className="font-heading font-semibold text-[24px] sm:text-[36px] text-[#231f18] leading-tight">
                What We Do{' '}
                <span className="font-serif-italic font-normal text-[#9a7211]">Best.</span>
              </h2>
            </div>
            <span className="font-mono-label text-[11px] uppercase tracking-widest text-[#9a7211]">
              0{activeIndex + 1} / 06
            </span>
          </div>

          {/* Mobile/Tablet 2x3 Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 lg:hidden">
            {SKIPER6_ITEMS.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative text-left rounded-[18px] overflow-hidden cursor-pointer border h-[132px] sm:h-[165px] transition-all duration-300 ${
                    isActive
                      ? 'border-[#d4af37] ring-2 ring-[#d4af37]/40 shadow-[0_12px_28px_-8px_rgba(184,134,11,0.28)]'
                      : 'border-[#d4af37]/30 opacity-85'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.15) 60%, transparent 100%)',
                    }}
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-full font-mono-label text-[9.5px] font-semibold border ${
                        isActive
                          ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-white border-white/40'
                          : 'bg-white/90 text-[#9a7211] border-[#d4af37]/30'
                      }`}
                    >
                      {item.id}
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <div className="px-2.5 py-1.5 rounded-xl bg-white/90 border border-white/95">
                      <div className="font-heading font-semibold text-[12.5px] sm:text-[13.5px] text-[#231f18] truncate">
                        {item.title}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Laptop/Desktop Horizontal Expanding Strip (@skiper-ui/skiper6) */}
          <div className="hidden lg:flex lg:items-stretch gap-3 h-[260px]">
            {SKIPER6_ITEMS.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <motion.div
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  animate={{
                    flex: isActive ? 2.5 : 1,
                    y: isActive ? -4 : 0,
                  }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative rounded-[22px] overflow-hidden cursor-pointer border ${
                    isActive
                      ? 'border-[#d4af37] shadow-[0_18px_36px_-10px_rgba(184,134,11,0.28)]'
                      : 'border-[#d4af37]/30 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(255,255,255,0.90) 0%, rgba(255,255,255,0.12) 60%, transparent 100%)',
                    }}
                  />
                  <div className="absolute top-3 left-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-mono-label text-[10px] font-semibold border ${
                        isActive
                          ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-white border-white/40'
                          : 'bg-white/90 text-[#9a7211] border-[#d4af37]/30'
                      }`}
                    >
                      {item.id}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="px-3 py-2 rounded-xl bg-white/88 border border-white/90">
                      <div className="font-heading font-semibold text-[13.5px] text-[#231f18] truncate">
                        {item.title}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Skiper6 Center-Out Staggered Title Reveal */}
          <div className="mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-[#d4af37]/25">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span className="font-mono-label text-[10px] sm:text-[10.5px] uppercase tracking-[0.18em] text-[#9a7211] font-semibold">
                    {active.id} • {active.tag}
                  </span>
                  <div className="overflow-hidden mt-1">
                    <h3 className="font-heading font-semibold text-[23px] sm:text-[36px] text-[#231f18] leading-tight flex flex-wrap">
                      {active.title.split('').map((char, i, arr) => {
                        const delay = 0.014 * Math.abs(i - (arr.length - 1) / 2);
                        return (
                          <motion.span
                            key={`${active.id}-${i}`}
                            initial={{ y: '100%', opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{
                              duration: 0.32,
                              ease: [0.22, 1, 0.36, 1],
                              delay,
                            }}
                            className="inline-block"
                          >
                            {char === ' ' ? '\u00A0' : char}
                          </motion.span>
                        );
                      })}
                    </h3>
                  </div>
                  <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#6e6452] mt-1 max-w-xl">
                    {active.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectService(active.title)}
                  className="ink-pill-btn px-5 py-2.5 text-[13px] inline-flex items-center justify-center gap-1.5 w-full sm:w-auto shrink-0 cursor-pointer"
                >
                  <span>Enquire</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   3A. @skiper-ui/skiper17 — STICKY CARD 002 (ROTATING & SCALING CARD STACK)
       Driven by direct getBoundingClientRect() scroll math + Framer Motion
       animate() on button/swipe clicks so it NEVER freezes on any browser.
   ═══════════════════════════════════════════════════════════════════════════ */
interface StickyCard002SlideProps {
  card: SkiperProjectItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  onSelectVisit: (name: string, status: string) => void;
}

const StickyCard002Slide: React.FC<StickyCard002SlideProps> = React.memo(
  ({ card, index, totalCards, progress, onSelectVisit }) => {
    const segments = Math.max(1, totalCards - 1);
    const step = 1 / segments;

    // Clean 2-stop ranges: strictly increasing [start, end]
    const enterStart = index === 0 ? 0 : (index - 1) * step;
    const enterEnd = index === 0 ? 1 : index * step;

    const isLast = index === totalCards - 1;
    const exitStart = isLast ? 0 : index * step;
    const exitEnd = isLast ? 1 : (index + 1) * step;

    const y = useTransform(
      progress,
      [enterStart, enterEnd],
      index === 0 ? ['0%', '0%'] : ['104%', '0%']
    );

    const scale = useTransform(
      progress,
      [exitStart, exitEnd],
      isLast ? [1, 1] : [1, 0.8]
    );

    const rotate = useTransform(
      progress,
      [exitStart, exitEnd],
      isLast ? [0, 0] : [0, 4.5]
    );

    return (
      <motion.div
        style={{
          y,
          scale,
          rotate,
          zIndex: index + 1,
          transformOrigin: 'center top',
        }}
        className="rounded-[24px] sm:rounded-[28px] absolute inset-0 h-full w-full overflow-hidden border border-[#d4af37]/65 bg-white shadow-[0_22px_50px_-12px_rgba(184,134,11,0.26)] will-change-transform"
      >
        <img
          src={card.image}
          alt={card.name}
          loading={index < 3 ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover contrast-[1.04] saturate-[1.06]"
        />

        {/* Crisp Subtle Bottom Scrim for High Photo Clarity */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.06) 28%, transparent 55%)',
          }}
        />

        {/* Top Metadata Pills */}
        <div className="absolute top-3.5 sm:top-5 left-3.5 sm:left-6 right-3.5 sm:right-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/95 border border-[#d4af37]/50 font-mono-label text-[10px] sm:text-[11px] font-semibold text-[#9a7211]">
              {String(index + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')} •{' '}
              {card.status}
            </span>
            <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-[#fbf6e8]/95 border border-[#d4af37]/40 font-mono-label text-[10.5px] font-semibold text-[#7b5b0c]">
              {card.tag}
            </span>
          </div>
          <span className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/95 border border-[#d4af37]/50 font-mono-label text-[10px] sm:text-[11px] font-semibold text-[#231f18] inline-flex items-center">
            <span className="truncate max-w-[160px] sm:max-w-none">{card.corridor}</span>
          </span>
        </div>

        {/* Bottom Info & Action Bar */}
        <div className="absolute bottom-3.5 sm:bottom-5 left-3.5 sm:left-6 right-3.5 sm:right-6 p-4 sm:p-6 rounded-[20px] sm:rounded-[24px] bg-white/95 border border-[#d4af37]/45 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
          <div className="min-w-0">
            <div className="font-mono-label text-[10px] sm:text-[11px] uppercase text-[#9a7211] font-semibold truncate">
              {card.category} • {card.metrics}
            </div>
            <h3 className="font-heading font-semibold text-[22px] sm:text-[30px] lg:text-[34px] text-[#231f18] leading-tight mt-0.5 truncate">
              {card.name}
            </h3>
            <p className="font-body text-[13px] sm:text-[14.5px] text-[#5c5240] mt-1 max-w-2xl line-clamp-2">
              {card.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectVisit(card.name, card.status)}
            className="ink-pill-btn px-4 py-2.5 sm:px-6 sm:py-3.5 text-[12.5px] sm:text-[13.5px] inline-flex items-center justify-center gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0 cursor-pointer"
          >
            <span>Book Site Visit</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }
);

export const StickyCard002: React.FC<{
  cards: SkiperProjectItem[];
  onSelectVisit: (name: string, status: string) => void;
}> = ({ cards, onSelectVisit }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const activeIdxRef = useRef<number>(0);
  const isJumpingRef = useRef<boolean>(false);
  const jumpTimerRef = useRef<number | null>(null);

  const progress = useMotionValue(0);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (isJumpingRef.current) return;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const stickyTop = window.innerWidth < 1024 ? 102 : 96;
      const stageHeight = stageRef.current?.offsetHeight || window.innerHeight - stickyTop - 24;
      const scrollable = Math.max(1, rect.height - stageHeight);
      const scrolled = -rect.top + stickyTop;
      const p = Math.max(0, Math.min(1, scrolled / scrollable));

      progress.set(p);

      const nextIdx = Math.max(
        0,
        Math.min(cards.length - 1, Math.round(p * (cards.length - 1)))
      );
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [cards.length, progress]);

  const jumpToCard = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(cards.length - 1, targetIdx));
    const targetP = cards.length > 1 ? clamped / (cards.length - 1) : 0;

    activeIdxRef.current = clamped;
    setActiveIdx(clamped);

    isJumpingRef.current = true;
    if (jumpTimerRef.current) {
      window.clearTimeout(jumpTimerRef.current);
    }
    animate(progress, targetP, {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    });

    const el = containerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const pageTop = window.scrollY + rect.top;
      const stickyTop = window.innerWidth < 1024 ? 102 : 96;
      const stageHeight = stageRef.current?.offsetHeight || window.innerHeight - stickyTop - 24;
      const scrollable = Math.max(1, rect.height - stageHeight);

      window.scrollTo({
        top: pageTop - stickyTop + targetP * scrollable,
        behavior: 'smooth',
      });
    }

    jumpTimerRef.current = window.setTimeout(() => {
      isJumpingRef.current = false;
    }, 520);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      style={{ height: `${Math.max(2, cards.length) * 34}vh` }}
    >
      <div
        ref={stageRef}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          if (Math.abs(deltaX) > 40) {
            jumpToCard(deltaX < 0 ? activeIdx + 1 : activeIdx - 1);
          }
          touchStartX.current = null;
        }}
        className="sticky top-[102px] lg:top-[96px] h-[calc(100dvh-124px)] min-h-[420px] max-h-[530px] sm:max-h-[600px] w-full flex flex-col items-center justify-center gap-3.5"
      >
        {/* Main @skiper-ui/skiper17 Stage */}
        <div className="relative flex-1 w-full max-w-5xl overflow-hidden rounded-[24px] sm:rounded-[28px]">
          {cards.map((card, i) => (
            <StickyCard002Slide
              key={card.id}
              card={card}
              index={i}
              totalCards={cards.length}
              progress={progress}
              onSelectVisit={onSelectVisit}
            />
          ))}
        </div>

        {/* Quick-Jump Bar */}
        <div className="mobbin-pill-bar px-2 sm:px-3 py-1.5 inline-flex items-center gap-1 max-w-full overflow-x-auto no-scrollbar z-20">
          <button
            type="button"
            onClick={() => jumpToCard(activeIdx - 1)}
            disabled={activeIdx === 0}
            aria-label="Previous Project"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[#9a7211] disabled:opacity-35 hover:bg-white shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {cards.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => jumpToCard(idx)}
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[11.5px] font-body font-semibold transition-all shrink-0 cursor-pointer ${
                activeIdx === idx
                  ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-white'
                  : 'text-[#6e6452] hover:text-[#9a7211]'
              }`}
            >
              0{idx + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => jumpToCard(activeIdx + 1)}
            disabled={activeIdx === cards.length - 1}
            aria-label="Next Project"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[#9a7211] disabled:opacity-35 hover:bg-white shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   3B. @skiper-ui/skiper16 — STICKY CARD 001 (LAYERED DECK CARD STACK)
       Each project card natively sticks at a cascading top offset and
       scales down smoothly as subsequent cards stack over it on scroll.
   ═══════════════════════════════════════════════════════════════════════════ */
interface StickyCardProps {
  i: number;
  total: number;
  project: SkiperProjectItem;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  onSelectVisit: (name: string, status: string) => void;
}

export const StickyCard_001: React.FC<StickyCardProps> = ({
  i,
  total,
  project,
  progress,
  range,
  targetScale,
  onSelectVisit,
}) => {
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div
      className="sticky flex items-center justify-center w-full mb-8 sm:mb-12"
      style={{
        top: `calc(96px + ${i * 18}px)`,
        zIndex: i + 1,
      }}
    >
      <motion.div
        style={{ scale }}
        className="relative w-full max-w-5xl origin-top rounded-[28px] sm:rounded-[32px] overflow-hidden border border-[#d4af37]/55 shadow-[0_24px_60px_-15px_rgba(184,134,11,0.26)] bg-white/95 backdrop-blur-xl transition-shadow duration-300 will-change-transform"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[340px] sm:min-h-[380px]">
          {/* Left 5 Cols: Project Architectural Visual */}
          <div className="lg:col-span-5 relative min-h-[220px] sm:min-h-[260px] lg:min-h-full overflow-hidden">
            <img
              src={project.image}
              alt={project.name}
              loading={i < 3 ? 'eager' : 'lazy'}
              className="absolute inset-0 w-full h-full object-cover contrast-[1.04] saturate-[1.06] transition-transform duration-700 hover:scale-105"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(255,255,255,0.45) 0%, rgba(255,252,245,0.04) 35%, transparent 65%)',
              }}
            />

            {/* Top Badges */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
              <span
                className={`px-3.5 py-1 rounded-full text-[11px] font-body font-semibold backdrop-blur-md border shadow-xs ${
                  project.status === 'Ongoing'
                    ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-white border-white/50'
                    : 'bg-white/90 text-[#9a7211] border-[#d4af37]/45'
                }`}
              >
                {project.status === 'Ongoing'
                  ? '● Active Ongoing Mandate'
                  : '✓ Delivered Landmark'}
              </span>
            </div>

            {/* Bottom Corridor + Card Counter */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-[#d4af37]/40 font-mono-label text-[11px] font-semibold text-[#9a7211] inline-flex items-center">
                {project.corridor}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-[#d4af37]/35 font-mono-label font-bold text-[11px] text-[#2c2619]">
                CARD {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Right 7 Cols: Glassmorphic Luxury Dossier */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-white/60 backdrop-blur-2xl">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#9a7211] font-semibold">
                  PORTFOLIO • {project.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#fbf7ec]/90 border border-[#d4af37]/35 font-mono-label text-[11px] text-[#9a7211] font-medium">
                  {project.tag}
                </span>
              </div>

              <h3 className="font-heading font-bold text-[28px] sm:text-[36px] text-[#2c2619] leading-[1.08]">
                {project.name}
                <span className="text-[#c59b27]">.</span>
              </h3>

              <p className="font-body text-[14px] sm:text-[15px] leading-relaxed text-[#5c503c]">
                {project.description}
              </p>

              {/* Gold Feature Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="p-3 rounded-2xl bg-white/80 border border-[#d4af37]/30">
                  <div className="font-mono-label text-[9.5px] uppercase tracking-wider text-[#9a7211]">
                    CONFIGURATION
                  </div>
                  <div className="font-body font-semibold text-[13px] text-[#2c2619] mt-0.5 truncate">
                    {project.metrics}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white/80 border border-[#d4af37]/30">
                  <div className="font-mono-label text-[9.5px] uppercase tracking-wider text-[#9a7211]">
                    CORRIDOR
                  </div>
                  <div className="font-body font-semibold text-[13px] text-[#2c2619] mt-0.5 truncate">
                    {project.corridor}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-white/80 border border-[#d4af37]/30">
                  <div className="font-mono-label text-[9.5px] uppercase tracking-wider text-[#9a7211]">
                    DILIGENCE
                  </div>
                  <div className="font-body font-semibold text-[13px] text-[#9a7211] mt-0.5 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#c59b27]" />
                    <span>100% Clear</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-4 border-t border-[#d4af37]/25 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#c59b27]" />
                <span className="font-mono-label text-[11px] uppercase tracking-wider text-[#6b5e49]">
                  White Horse Ventures Mandate
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectVisit(project.name, project.status)}
                className="ink-pill-btn px-5 py-2.5 sm:px-6 sm:py-3 text-[13px] inline-flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-[1.02] transition-transform"
              >
                <Calendar className="w-4 h-4 text-[#c59b27]" />
                <span>Book Site Visit</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export const Skiper16CardStack: React.FC<{
  projects: SkiperProjectItem[];
  onSelectVisit: (name: string, status: string) => void;
}> = ({ projects, onSelectVisit }) => {
  const [stackFilter, setStackFilter] = useState<'Ongoing' | 'Completed'>('Ongoing');
  const [viewMode, setViewMode] = useState<'stack' | 'deck' | 'grid'>('stack');
  const deckContainerRef = useRef<HTMLDivElement>(null);
  const deckProgress = useMotionValue(0);

  const displayedProjects = projects.filter((p) => p.status === stackFilter);

  useEffect(() => {
    if (viewMode !== 'deck') return;
    const updateDeckScroll = () => {
      const el = deckContainerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight * 0.65);
      const scrolled = -rect.top + 96;
      const p = Math.max(0, Math.min(1, scrolled / scrollable));
      deckProgress.set(p);
    };

    updateDeckScroll();
    window.addEventListener('scroll', updateDeckScroll, { passive: true });
    window.addEventListener('resize', updateDeckScroll);
    return () => {
      window.removeEventListener('scroll', updateDeckScroll);
      window.removeEventListener('resize', updateDeckScroll);
    };
  }, [viewMode, stackFilter, displayedProjects.length, deckProgress]);

  return (
    <section id="portfolio" className="py-10 sm:py-16 px-3.5 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        {/* Glass Control Header */}
        <div className="mobbin-card p-5 sm:p-7 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flux-kicker mb-1.5">CURATED PORTFOLIO</div>
            <h2 className="font-heading font-semibold text-[26px] sm:text-[38px] text-[#231f18] leading-tight">
              18 Signature{' '}
              <span className="font-serif-italic font-normal text-[#9a7211]">
                Developments.
              </span>
            </h2>
            <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#6b5e49] mt-1.5 max-w-xl">
              Scroll through our Skiper UI interactive card stack. Each luxury mandate scales and layers in real time as you scroll.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Ongoing vs Completed Switcher */}
            <div className="mobbin-pill-bar inline-flex items-center">
              {(['Ongoing', 'Completed'] as const).map((tab) => {
                const active = stackFilter === tab;
                const count = projects.filter((p) => p.status === tab).length;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStackFilter(tab)}
                    className={`px-4 py-1.5 rounded-full text-[12.5px] font-body font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-white shadow-xs'
                        : 'text-[#6e6452] hover:text-[#9a7211]'
                    }`}
                  >
                    {tab} ({count})
                  </button>
                );
              })}
            </div>

            {/* Skiper Card Stack / Layered Deck / Grid View Switcher */}
            <div className="mobbin-pill-bar inline-flex items-center">
              <button
                type="button"
                onClick={() => setViewMode('stack')}
                className={`px-3 py-1.5 rounded-full text-[12px] font-body font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'stack'
                    ? 'bg-[#231f18] text-white shadow-xs'
                    : 'text-[#6e6452] hover:text-[#231f18]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Card Stack</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('deck')}
                className={`px-3 py-1.5 rounded-full text-[12px] font-body font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'deck'
                    ? 'bg-[#231f18] text-white shadow-xs'
                    : 'text-[#6e6452] hover:text-[#231f18]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Layered Deck</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-full text-[12px] font-body font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#231f18] text-white shadow-xs'
                    : 'text-[#6e6452] hover:text-[#231f18]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic View: Skiper17 Rotating Card Stack (default) | Skiper16 Layered Deck | Grid */}
        {viewMode === 'stack' ? (
          <StickyCard002
            key={stackFilter}
            cards={displayedProjects}
            onSelectVisit={onSelectVisit}
          />
        ) : viewMode === 'deck' ? (
          <div
            ref={deckContainerRef}
            className="relative flex w-full flex-col items-center justify-center pb-[32vh] pt-2"
          >
            {displayedProjects.map((project, i) => {
              const count = displayedProjects.length;
              const targetScale = Math.max(0.78, 1 - (count - i - 1) * 0.032);
              const step = 1 / Math.max(1, count - 1);
              const rangeStart = Math.min(0.95, i * step);
              return (
                <StickyCard_001
                  key={`${stackFilter}-${project.id}`}
                  i={i}
                  total={count}
                  project={project}
                  progress={deckProgress}
                  range={[rangeStart, 1]}
                  targetScale={targetScale}
                  onSelectVisit={onSelectVisit}
                />
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {displayedProjects.map((project, idx) => (
              <div
                key={project.id}
                onClick={() => onSelectVisit(project.name, project.status)}
                className="mobbin-card overflow-hidden flex flex-col justify-between group cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="relative h-52 sm:h-56 w-full overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(255,255,255,0.7) 0%, transparent 60%)',
                    }}
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md border border-[#d4af37]/35 font-mono-label text-[10px] font-semibold text-[#9a7211]">
                    0{idx + 1} • {project.corridor}
                  </span>
                </div>
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3 bg-white/70">
                  <div className="min-w-0">
                    <div className="font-mono-label text-[10px] uppercase text-[#9a7211] font-semibold truncate">
                      {project.category} • {project.metrics}
                    </div>
                    <h3 className="font-heading font-bold text-[18px] text-[#231f18] mt-0.5 truncate">
                      {project.name}
                    </h3>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-white border border-[#d4af37]/35 flex items-center justify-center text-[#9a7211] group-hover:bg-[#d4af37] group-hover:text-white transition-colors shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};


interface RealEstateRollerLine {
  primary: string;
  accent: string;
  projectRef: string;
}

const REAL_ESTATE_3D_LINES: RealEstateRollerLine[] = [
  {
    primary: 'North Bengaluru',
    accent: 'Sky Residences',
    projectRef: 'Royal Crest',
  },
  {
    primary: 'Devanahalli',
    accent: 'Villa Plots',
    projectRef: 'Secret Grove',
  },
  {
    primary: '100% RERA & Title',
    accent: 'Verified Mandates',
    projectRef: 'Futurity Homes',
  },
  {
    primary: 'Grade-A Commercial',
    accent: '& Retail Assets',
    projectRef: 'Urban X',
  },
  {
    primary: 'Yelahanka & Nandi',
    accent: 'Hill Estates',
    projectRef: 'Tranquil Hills',
  },
  {
    primary: 'RK Hegde Nagar',
    accent: 'Signature Homes',
    projectRef: 'DH Fortune Residence',
  },
  {
    primary: 'Exclusive Builder',
    accent: 'Sales Mandates',
    projectRef: 'Garuda Enclave',
  },
];

const Skiper88RollerItem: React.FC<{
  item: RealEstateRollerLine;
  itemAngle: number;
  radius: number;
  drumRotateX: MotionValue<number>;
  onSelectTopic: (projectName: string, status: string) => void;
}> = ({ item, itemAngle, radius, drumRotateX, onSelectTopic }) => {
  const liveAngle = useTransform(drumRotateX, (rot) => rot + itemAngle);

  const opacity = useTransform(
    liveAngle,
    [-64, -32, 0, 32, 64],
    [0, 0.35, 1, 0.35, 0]
  );

  const scale = useTransform(liveAngle, [-64, 0, 64], [0.86, 1, 0.86]);

  return (
    <div
      style={{
        transform: `rotateX(${itemAngle}deg) translateZ(${radius}px)`,
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
      className="absolute inset-x-0 top-1/2 -mt-6 sm:-mt-8 h-12 sm:h-16 mx-auto flex items-center justify-center"
    >
      <motion.div
        onClick={() => onSelectTopic(item.projectRef, 'Ongoing')}
        style={{
          opacity,
          scale,
        }}
        className="flex flex-wrap items-baseline justify-center text-center cursor-pointer group px-3 gap-x-2 sm:gap-x-3.5"
      >
        <span className="font-heading font-semibold text-[20px] sm:text-[34px] lg:text-[46px] leading-none text-[#231f18] group-hover:text-[#9a7211] transition-colors">
          {item.primary}
        </span>
        <span className="font-serif-italic font-normal text-[20px] sm:text-[34px] lg:text-[46px] leading-none text-[#9a7211]">
          {item.accent}
        </span>
      </motion.div>
    </div>
  );
};

export const Skiper88RealEstateRoller: React.FC<{

  lines?: Array<{ primary: string; accent: string; projectRef: string }>;
  onSelectTopic: (projectName: string, status: string) => void;
}> = ({ lines, onSelectTopic }) => {
  const displayLines = lines && lines.length > 0 ? lines : REAL_ESTATE_3D_LINES;
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const angleStep = 32;
  const mid = (displayLines.length - 1) / 2;
  const maxSweep = mid * angleStep;

  const drumRotateX = useMotionValue(0);

  useEffect(() => {
    const updateRoller = () => {
      setIsMobile(window.innerWidth < 640);
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when section bottom enters viewport, 1 when section top leaves viewport
      const totalTravel = vh + rect.height;
      const rawP = (vh - rect.top) / Math.max(1, totalTravel);
      const clampedP = Math.max(0.12, Math.min(0.88, rawP));
      const normalized = (clampedP - 0.12) / (0.88 - 0.12); // 0 -> 1
      const deg = -maxSweep + normalized * (maxSweep * 2);
      drumRotateX.set(deg);
    };

    updateRoller();
    window.addEventListener('scroll', updateRoller, { passive: true });
    window.addEventListener('resize', updateRoller);
    return () => {
      window.removeEventListener('scroll', updateRoller);
      window.removeEventListener('resize', updateRoller);
    };
  }, [drumRotateX, maxSweep]);

  const radius = isMobile ? 115 : 165;

  return (
    <section
      ref={sectionRef}
      className="py-6 sm:py-12 px-3.5 sm:px-6 lg:px-10 select-none overflow-hidden"
    >
      <div className="max-w-5xl mx-auto text-center mb-2">
        <span className="flux-kicker">BENGALURU GROWTH CORRIDORS</span>
      </div>

      <div
        className="relative h-[220px] sm:h-[300px] w-full max-w-6xl mx-auto flex items-center justify-center"
        style={{
          perspective: isMobile ? '900px' : '1200px',
          transformStyle: 'preserve-3d',
        }}
      >
        <motion.div
          style={{
            rotateX: drumRotateX,
            transformStyle: 'preserve-3d',
          }}
          className="relative w-full h-full flex items-center justify-center will-change-transform"
        >
          {displayLines.map((item, idx) => {
            const itemAngle = (mid - idx) * angleStep;
            return (
              <Skiper88RollerItem
                key={item.primary}
                item={item}
                itemAngle={itemAngle}
                radius={radius}
                drumRotateX={drumRotateX}
                onSelectTopic={onSelectTopic}
              />
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
