import { useEffect, useRef } from 'react';
import { invalidate } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Smoothed 0..1 progress across the animation stage; renders only when it changes. */
export function useExperienceScroll({ triggerRef, reducedMotion = false } = {}) {
  const progressRef = useRef(0);

  useEffect(() => {
    const tween = gsap.to(progressRef, {
      current: 1,
      ease: 'none',
      onUpdate: () => invalidate(),
      scrollTrigger: {
        trigger: triggerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reducedMotion ? true : 0.5,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [triggerRef, reducedMotion]);

  return { progressRef };
}
