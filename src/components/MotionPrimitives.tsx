import React, { useEffect, useRef } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface TitleSegment {
  text: string;
  className?: string;
}

interface ScrollWordTitleProps {
  text?: string;
  segments?: TitleSegment[];
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p';
  className?: string;
  immediate?: boolean;
  stagger?: number;
  delay?: number;
}

/**
 * Splits headings into word spans and reveals them word-by-word using GSAP + ScrollTrigger.
 */
export function ScrollWordTitle({
  text,
  segments,
  as = 'h2',
  className = '',
  immediate = false,
  stagger = 0.055,
  delay = 0,
}: ScrollWordTitleProps) {
  const containerRef = useRef<HTMLElement | null>(null);

  const resolvedSegments: TitleSegment[] =
    segments && segments.length > 0
      ? segments
      : text
      ? [{ text }]
      : [];

  const signature = resolvedSegments.map((s) => s.text).join('|');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const wordEls = el.querySelectorAll<HTMLElement>('.gsap-word-inner');
    if (!wordEls.length) return;

    if (prefersReducedMotion) {
      gsap.set(wordEls, { yPercent: 0, opacity: 1, rotateZ: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const rect = el.getBoundingClientRect();
      const alreadyInView =
        immediate ||
        (typeof window !== 'undefined' && rect.top <= window.innerHeight * 0.96);

      if (alreadyInView) {
        gsap.fromTo(
          wordEls,
          { yPercent: 110, opacity: 0, rotateZ: 1.5 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration: 0.65,
            delay,
            stagger,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      } else {
        gsap.fromTo(
          wordEls,
          { yPercent: 115, opacity: 0, rotateZ: 1.5 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration: 0.65,
            delay,
            stagger,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 98%',
              once: true,
            },
          }
        );
      }
    }, el);

    const safetyRefresh = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 360);

    return () => {
      window.clearTimeout(safetyRefresh);
      ctx.revert();
    };
  }, [signature, immediate, stagger, delay]);

  const Tag = as;

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={className}
    >
      {resolvedSegments.map((seg, segIdx) => {
        const words = seg.text.trim().split(/\s+/).filter(Boolean);
        return (
          <React.Fragment key={segIdx}>
            {words.map((word, wIdx) => (
              <React.Fragment key={`${segIdx}-${wIdx}`}>
                <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                  <span
                    className={`gsap-word-inner inline-block will-change-transform ${
                      seg.className || ''
                    }`}
                  >
                    {word}
                  </span>
                </span>
                {(wIdx < words.length - 1 || segIdx < resolvedSegments.length - 1) && (
                  <span> </span>
                )}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}

/**
 * Attaches GSAP + ScrollTrigger section & stagger animations + parallax inside any dashboard page container.
 */
export function useGsapScrollContainers(
  containerRef: React.RefObject<HTMLElement | null>,
  deps: React.DependencyList = []
) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const staggerGroups = root.querySelectorAll<HTMLElement>('[data-gsap-stagger]');
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-gsap-item]');
        if (!items.length) return;
        const rect = group.getBoundingClientRect();
        const inView =
          typeof window !== 'undefined' && rect.top <= window.innerHeight * 0.98;

        gsap.fromTo(
          items,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            ...(inView
              ? {}
              : {
                  scrollTrigger: {
                    trigger: group,
                    start: 'top 98%',
                    once: true,
                  },
                }),
          }
        );
      });

      const parallaxEls = root.querySelectorAll<HTMLElement>('[data-gsap-parallax]');
      parallaxEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: -10 },
          {
            y: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });
    }, root);

    const refreshTimer1 = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    const refreshTimer2 = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 400);

    return () => {
      window.clearTimeout(refreshTimer1);
      window.clearTimeout(refreshTimer2);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

interface MotionCoverProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
}

/**
 * Motion entrance wrapper for cover visuals, hero media, and preview panels.
 */
export function MotionCover({
  children,
  className = '',
  delay = 0.08,
  ...rest
}: MotionCoverProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.965 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.52, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface MotionCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  index?: number;
  interactive?: boolean;
}

/**
 * Motion viewport entrance wrapper for dashboard cards.
 */
export function MotionCard({
  children,
  className = '',
  index = 0,
  interactive = true,
  ...rest
}: MotionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      whileHover={interactive ? { y: -4 } : undefined}
      whileTap={interactive ? { scale: 0.99 } : undefined}
      transition={{
        duration: 0.34,
        delay: Math.min(index * 0.045, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
