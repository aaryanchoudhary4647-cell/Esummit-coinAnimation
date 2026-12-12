import React, { useCallback, useState } from 'react';
import { coinConfig } from '../config/coinConfig';
import { useCoinScroll } from '../hooks/useCoinScroll';
import { useCameraScroll } from '../hooks/useCameraScroll';
import { useViewportPreset, checkWebGLSupport } from '../hooks/useViewportPreset';
import { CoinBackground } from './CoinBackground';
import { CoinCanvas } from './CoinCanvas';
import { LoadingScreen } from './LoadingScreen';

/**
 * Reusable, self-contained 3D Coin & Cinematic Camera Staircase Background Experience.
 *
 * Layer 1 (z-0): Dark burgundy negative space (+ static image fallback if WebGL unavailable)
 * Layer 2 (z-10): Unified R3F canvas with the staircase backdrop plane + rolling coin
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

  const {
    width,
    height,
    breakpointKey,
    preset,
    dpr,
    reducedMotion,
  } = useViewportPreset(config);

  const { progressRef, targetProgressRef } = useCoinScroll({
    triggerRef: scrollContainerRef,
    scrub: config.animation.scroll.scrub,
    disabled: false,
  });

  const { targetCameraRef } = useCameraScroll({
    triggerRef: scrollContainerRef,
    cameraAnimation: config.cameraAnimation,
    restingCamera: preset.camera,
    breakpointKey,
    reducedMotion,
  });

  const handleReady = useCallback(() => {
    setIsReady(true);
    onSceneReady?.();
  }, [onSceneReady]);

  return (
    <>
      {showLoader && <LoadingScreen isVisible={!isReady} />}

      <CoinBackground
        backgroundUrl={config.assets.backgroundUrl}
        imageAspect={config.assets.backgroundAspect}
        viewportWidth={width}
        viewportHeight={height}
        objectPosition={preset.background.objectPosition}
        backgroundScale={preset.background.scale}
        fit={preset.background.fit}
        backgroundOpacity={config.animation.backgroundOpacity}
        showStaticImage={!webglSupported || canvasFailed}
      />

      <CoinCanvas
        config={config}
        preset={preset}
        dpr={dpr}
        viewportWidth={width}
        viewportHeight={height}
        progressRef={progressRef}
        targetProgressRef={targetProgressRef}
        targetCameraRef={targetCameraRef}
        reducedMotion={reducedMotion}
        webglSupported={webglSupported}
        onFallback={() => setCanvasFailed(true)}
        onReady={handleReady}
      />
    </>
  );
}
