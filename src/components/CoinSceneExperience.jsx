import React, { useCallback, useState } from 'react';
import { coinConfig } from '../config/coinConfig';
import { useExperienceScroll } from '../hooks/useExperienceScroll';
import { useViewportPreset, checkWebGLSupport } from '../hooks/useViewportPreset';
import { CoinBackground } from './CoinBackground';
import { CoinCanvas } from './CoinCanvas';
import { LoadingScreen } from './LoadingScreen';

/**
 * Reusable, self-contained 3D Coin-on-Wave Staircase Experience.
 *
 * Layer 1 (z-0): Deep #050207 near-black backdrop (+ fallback if WebGL unavailable)
 * Layer 2 (z-10): Unified R3F canvas with the vertical-wave staircase + stationary silver coin
 * Caller content (z-20+): Full-screen interactive website sections above the animation
 */
export function CoinSceneExperience({
  scrollContainerRef,
  config = coinConfig,
  showLoader = true,
  onSceneReady,
}) {
  const [isReady, setIsReady] = useState(false);
  const [webglSupported] = useState(checkWebGLSupport);
  const [canvasFailed, setCanvasFailed] = useState(false);

  const { dpr, reducedMotion } = useViewportPreset(config);

  const { progressRef } = useExperienceScroll({
    triggerRef: scrollContainerRef,
    config,
    reducedMotion,
  });

  const handleReady = useCallback(() => {
    setIsReady(true);
    onSceneReady?.();
  }, [onSceneReady]);

  return (
    <>
      {showLoader && <LoadingScreen isVisible={!isReady} />}

      <CoinBackground showStaticImage={!webglSupported || canvasFailed} />

      <CoinCanvas
        config={config}
        dpr={dpr}
        progressRef={progressRef}
        webglSupported={webglSupported}
        onFallback={() => setCanvasFailed(true)}
        onReady={handleReady}
      />
    </>
  );
}
