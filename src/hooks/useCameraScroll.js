import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { coinConfig } from '../config/coinConfig';

gsap.registerPlugin(ScrollTrigger);

function createRestingState(restingCamera) {
  return {
    posX: restingCamera.position[0],
    posY: restingCamera.position[1],
    posZ: restingCamera.position[2],
    targetX: 0,
    targetY: 0,
    targetZ: 0,
    fov: restingCamera.fov,
    roll: 0,
  };
}

function scaleKeyframe(keyframe, restingCamera, intensity) {
  const [rx, ry, rz] = restingCamera.position;
  const baseFov = restingCamera.fov;

  return {
    posX: rx + (keyframe.position[0] - rx) * intensity,
    posY: ry + (keyframe.position[1] - ry) * intensity,
    posZ: rz + (keyframe.position[2] - rz) * intensity,
    targetX: keyframe.target[0] * intensity,
    targetY: keyframe.target[1] * intensity,
    targetZ: keyframe.target[2] * intensity,
    fov: baseFov + (keyframe.fov - baseFov) * intensity,
    roll: (keyframe.roll || 0) * intensity,
  };
}

/**
 * GSAP ScrollTrigger hook that scrubs cinematic camera keyframes (position,
 * lookAt target, FOV zoom, and subtle roll) into a mutable ref with zero React re-renders.
 *
 * Respects responsive intensity multipliers (reduced motion on mobile) and
 * `prefers-reduced-motion`.
 */
export function useCameraScroll({
  triggerRef,
  cameraAnimation = coinConfig.cameraAnimation,
  restingCamera = coinConfig.presets.desktop.camera,
  breakpointKey = 'desktop',
  reducedMotion = false,
} = {}) {
  const targetCameraRef = useRef(createRestingState(restingCamera));

  useEffect(() => {
    const intensity = reducedMotion
      ? 0
      : cameraAnimation.intensity?.[breakpointKey] ?? 1;

    const keyframes = cameraAnimation.keyframes || [];
    if (intensity <= 0 || keyframes.length === 0) {
      Object.assign(targetCameraRef.current, createRestingState(restingCamera));
      return undefined;
    }

    const scaled = keyframes.map((kf) => ({
      at: kf.at,
      state: scaleKeyframe(kf, restingCamera, intensity),
    }));

    // Initialize immediately at t = 0 pose
    Object.assign(targetCameraRef.current, scaled[0].state);

    const triggerEl = triggerRef?.current || document.documentElement;
    if (!triggerEl) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: cameraAnimation.scrub ?? 0.9,
          invalidateOnRefresh: true,
        },
      });

      for (let i = 1; i < scaled.length; i++) {
        const prev = scaled[i - 1];
        const curr = scaled[i];
        const duration = Math.max(curr.at - prev.at, 0.001);

        tl.to(
          targetCameraRef.current,
          {
            ...curr.state,
            duration,
            ease: 'sine.inOut',
          },
          prev.at
        );
      }
    }, triggerEl);

    const refreshId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, [triggerRef, cameraAnimation, restingCamera, breakpointKey, reducedMotion]);

  return { targetCameraRef };
}
