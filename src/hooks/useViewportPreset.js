import { useEffect, useMemo, useState } from 'react';
import { coinConfig, getBreakpointKey } from '../config/coinConfig';

/**
 * Checks if WebGL is supported in the current browser environment.
 */
export function checkWebGLSupport() {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function getViewportMetrics() {
  if (typeof window === 'undefined') {
    return { width: 1440, height: 900 };
  }
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

function getReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Tracks viewport dimensions, active responsive preset, DPR cap, and reduced-motion preference.
 */
export function useViewportPreset(config = coinConfig) {
  const [viewport, setViewport] = useState(getViewportMetrics);
  const [reducedMotion, setReducedMotion] = useState(getReducedMotion);

  useEffect(() => {
    let rafId = null;

    const handleResize = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        setViewport(getViewportMetrics());
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (event) => {
      setReducedMotion(event.matches);
    };

    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener('change', handleMotionChange);
    } else if (mediaQuery?.addListener) {
      mediaQuery.addListener(handleMotionChange);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMotionChange);
      } else if (mediaQuery?.removeListener) {
        mediaQuery.removeListener(handleMotionChange);
      }
    };
  }, []);

  return useMemo(() => {
    const breakpointKey = getBreakpointKey(viewport.width);
    const preset =
      config.presets?.[breakpointKey] ||
      config.presets?.desktop || {
        camera: config.camera,
        coin: { scale: 1 },
      };
    const dpr = config.performance?.dpr?.[breakpointKey] || [1, 1.5];

    return {
      width: viewport.width,
      height: viewport.height,
      breakpointKey,
      preset,
      dpr,
      reducedMotion,
    };
  }, [viewport.width, viewport.height, config, reducedMotion]);
}
