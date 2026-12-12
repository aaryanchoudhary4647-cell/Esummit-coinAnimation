import React from 'react';
import { coinConfig } from '../config/coinConfig';
import { computeBackgroundRect } from '../utils/coinPath';

/**
 * LAYER 1 — DARK BURGUNDY NEGATIVE SPACE & WEBGL-UNAVAILABLE STATIC FALLBACK
 *
 * When WebGL is active, StaircaseBackdropPlane renders staircase-bg.webp inside the
 * unified 3D camera frustum above this dark burgundy void so camera zooms, pans, and
 * perspective shifts transform both staircase and coin in lockstep.
 * When WebGL is unavailable, this component renders the static staircase image directly.
 */
export function CoinBackground({
  backgroundUrl = coinConfig.assets.backgroundUrl,
  imageAspect = coinConfig.assets.backgroundAspect,
  viewportWidth = 1440,
  viewportHeight = 900,
  objectPosition = '50% 54%',
  backgroundScale = 0.78,
  fit = 'contain',
  backgroundOpacity = coinConfig.animation.backgroundOpacity,
  showStaticImage = false,
}) {
  const rect = showStaticImage
    ? computeBackgroundRect({
        viewportWidth,
        viewportHeight,
        imageAspect,
        objectPosition,
        fit,
        backgroundScale,
      })
    : null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050205]"
    >
      {/* Rich dark burgundy negative space surrounding the zoomed-out staircase */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 72% at 50% 56%, rgba(44, 4, 20, 0.48) 0%, rgba(15, 2, 8, 0.85) 56%, #050205 100%)',
        }}
      />

      {showStaticImage && rect && (
        <img
          src={backgroundUrl}
          alt=""
          decoding="async"
          fetchPriority="high"
          draggable={false}
          className="absolute select-none object-fill"
          style={{
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            opacity: backgroundOpacity,
            maskImage:
              'radial-gradient(ellipse 68% 64% at 50% 54%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 64% at 50% 54%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
          }}
        />
      )}
    </div>
  );
}
