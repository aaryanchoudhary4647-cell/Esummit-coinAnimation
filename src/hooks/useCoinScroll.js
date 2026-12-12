import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reusable GSAP ScrollTrigger hook that tracks overall page (or container) scroll
 * progress [0..1] in refs without triggering React re-renders on scroll frames.
 *
 * @param {Object} options
 * @param {React.RefObject<HTMLElement>} [options.triggerRef] - Scroll container element (defaults to document.documentElement)
 * @param {string} [options.start='top top']
 * @param {string} [options.end='bottom bottom']
 * @param {number|boolean} [options.scrub=0.85]
 * @param {boolean} [options.disabled=false]
 * @returns {{ progressRef: React.MutableRefObject<number>, targetProgressRef: React.MutableRefObject<number> }}
 */
export function useCoinScroll({
  triggerRef,
  start = 'top top',
  end = 'bottom bottom',
  scrub = 0.85,
  disabled = false,
} = {}) {
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);

  useEffect(() => {
    if (disabled) {
      targetProgressRef.current = 0;
      progressRef.current = 0;
      return undefined;
    }

    const triggerEl = triggerRef?.current || document.documentElement;
    if (!triggerEl) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerEl,
        start,
        end,
        scrub,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          targetProgressRef.current = self.progress;
        },
      });
    }, triggerEl);

    // Ensure accurate measurements after fonts/layout settle
    const refreshId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, [triggerRef, start, end, scrub, disabled]);

  return { progressRef, targetProgressRef };
}
