/**
 * Central configuration for the 3D Silver Coin Continuous Pathway Background Experience
 * and Scroll-Driven Cinematic Camera Choreography.
 *
 * The staircase is treated as ONE continuous flowing architectural pathway.
 * The coin acts as a physical upright wheel rolling along the 3D curve tangent with
 * rotation coupled to travelled arc distance: rollingAngle = -travelledDistance / coinRadius.
 * The Three.js camera dynamically zooms, pans, shifts perspective, and subtly rolls
 * across the five sections independently of the coin's physical rolling physics.
 */
export const coinConfig = {
  assets: {
    modelUrl: '/assets/silver-coin.glb',
    backgroundUrl: '/assets/staircase-bg.webp',
    // Native 16:9 aspect ratio of staircase-bg.webp (1024x576)
    backgroundAspect: 16 / 9,
  },

  breakpoints: {
    mobileMax: 767,
    tabletMax: 1199,
  },

  /**
   * Continuous rolling, fixed right-facing orientation, Hero-exit entrance, and backdrop opacity.
   */
  animation: {
    scroll: {
      scrub: 0.75,
      lerpSpeed: 7.5,
    },
    // Resolution for arc-length parameterization along the CatmullRomCurve3
    arcLengthDivisions: 400,
    // Fixed Y-axis facing angle in radians (+0.42 rad ≈ 24° angled toward right side of screen)
    fixedFacingYaw: 0.42,
    // Smooth entrance window as user scrolls past Hero into Vision (normalized progress 0..1)
    entrance: {
      startProgress: 0.1,
      endProgress: 0.24,
      startScaleMultiplier: 0.82,
    },
    // Subtle background staircase opacity (0..1) so foreground content stays dominant
    backgroundOpacity: 0.56,
  },

  /**
   * Cinematic camera keyframes synchronized to overall page scroll progress [0..1].
   *
   * Each keyframe defines offsets/targets relative to the resting world scene:
   * - at: normalized scroll timeline position (0 = start, 1 = end)
   * - position: [x, y, z] camera position in 3D world units
   * - target: [x, y, z] camera lookAt target
   * - fov: perspective field of view in degrees (lower = zoomed in, higher = zoomed out)
   * - roll: subtle camera roll around the view axis in radians
   */
  cameraAnimation: {
    scrub: 0.9,
    lerpSpeed: 5.5,
    // Responsive intensity multipliers applied to camera deltas from the resting frame
    intensity: {
      desktop: 1.0,
      tablet: 0.65,
      mobile: 0.35,
    },
    keyframes: [
      // Hero (0.00 -> 0.16): Wide establishing view, then gradual zoom-in toward entry
      {
        at: 0.0,
        position: [0.0, 0.05, 11.4],
        target: [0.0, -0.08, 0.0],
        fov: 40.0,
        roll: 0.0,
      },
      {
        at: 0.16,
        position: [-0.85, -0.24, 9.75],
        target: [-0.72, -0.22, 0.0],
        fov: 35.5,
        roll: -0.018,
      },
      // Vision (0.28 -> 0.38): Pan gently along coin's climb + subtle zoom-out
      {
        at: 0.33,
        position: [-0.15, 0.06, 10.85],
        target: [0.18, -0.04, 0.0],
        fov: 38.5,
        roll: 0.014,
      },
      // Innovation (0.48 -> 0.64): Closer framing following coin across central crest
      {
        at: 0.52,
        position: [0.68, 0.18, 9.2],
        target: [0.55, 0.02, 0.0],
        fov: 34.0,
        roll: -0.022,
      },
      {
        at: 0.65,
        position: [1.1, 0.04, 9.7],
        target: [0.92, -0.05, 0.0],
        fov: 35.5,
        roll: 0.015,
      },
      // Impact (0.76 -> 0.86): Pull back + diagonal angle shift revealing wider environment
      {
        at: 0.8,
        position: [0.35, 0.46, 11.2],
        target: [0.85, 0.05, 0.0],
        fov: 39.5,
        roll: 0.024,
      },
      // Final CTA (0.92 -> 1.00): Settle calmly into a wide, balanced composition
      {
        at: 0.93,
        position: [0.15, 0.1, 11.15],
        target: [0.15, 0.04, 0.0],
        fov: 39.0,
        roll: 0.0,
      },
      {
        at: 1.0,
        position: [0.15, 0.1, 11.15],
        target: [0.15, 0.04, 0.0],
        fov: 39.0,
        roll: 0.0,
      },
    ],
  },

  /**
   * Controlled studio lighting setup for polished sterling silver + engraved relief visibility.
   */
  lighting: {
    ambientIntensity: 0.25,
    // A. Key light: bright neutral-white above and in front to illuminate front face & text
    keyLight: {
      position: [-4.2, 6.2, 6.8],
      intensity: 3.2,
      color: '#ffffff',
    },
    // Grazing relief light: skims across the face to pop normal-mapped lettering & emblem
    grazingLight: {
      position: [6.5, 3.2, 2.2],
      intensity: 2.2,
      color: '#f2f6ff',
    },
    // B. Fill light: softer cool light from opposite side so details never crush to black
    fillLight: {
      position: [4.0, -1.8, 5.2],
      intensity: 1.15,
      color: '#dce5f5',
    },
    // C. Rim lights: bright silver silhouette outline + subtle staircase magenta edge bounce
    rimLight: {
      position: [-2.2, 4.5, -5.5],
      intensity: 3.4,
      color: '#ffffff',
    },
    magentaRimLight: {
      position: [3.5, -3.5, 2.2],
      intensity: 2.2,
      color: '#ff2b78',
    },
  },

  /**
   * Subtle PBR material refinements applied on top of the GLB's original textures.
   */
  materialTuning: {
    front: {
      color: '#f5f7fc',
      metalness: 0.92,
      roughness: 0.22,
      normalScale: 1.85,
      envMapIntensity: 1.65,
    },
    rimAndBack: {
      color: '#bcc4d2',
      metalness: 0.95,
      roughness: 0.2,
      envMapIntensity: 1.75,
    },
  },

  /**
   * Responsive DPR caps for performance optimization.
   */
  performance: {
    dpr: {
      desktop: [1, 1.5],
      tablet: [1, 1.5],
      mobile: [1, 1],
    },
  },

  /**
   * Smooth control points defining the continuous architectural pathway across
   * staircase-bg.webp (u: 0..1 left-to-right, v: 0..1 top-to-bottom, z: 3D depth).
   */
  pathwayPoints: [
    { u: 0.08, v: 0.85, z: 0.85 },
    { u: 0.25, v: 0.77, z: 0.45 },
    { u: 0.43, v: 0.66, z: -0.05 },
    { u: 0.56, v: 0.6, z: -0.35 },
    { u: 0.68, v: 0.635, z: 0.15 },
    { u: 0.79, v: 0.635, z: -0.25 },
    { u: 0.88, v: 0.515, z: -0.75 },
    { u: 0.95, v: 0.415, z: -1.15 },
  ],

  /**
   * Breakpoint-specific resting camera framing, zoomed-out staircase framing, and coin radius.
   */
  presets: {
    desktop: {
      camera: {
        position: [0, 0, 10.5],
        fov: 38,
      },
      background: {
        fit: 'contain',
        scale: 0.78,
        objectPosition: '50% 54%',
        planeZ: -0.15,
      },
      coin: {
        scale: 0.8,
      },
    },

    tablet: {
      camera: {
        position: [0, 0, 10.5],
        fov: 38,
      },
      background: {
        fit: 'contain',
        scale: 0.84,
        objectPosition: '50% 56%',
        planeZ: -0.15,
      },
      coin: {
        scale: 0.58,
      },
    },

    mobile: {
      camera: {
        position: [0, 0, 10.5],
        fov: 38,
      },
      background: {
        fit: 'contain',
        scale: 0.94,
        objectPosition: '50% 62%',
        planeZ: -0.15,
      },
      coin: {
        scale: 0.44,
      },
    },
  },
};

/**
 * Helper to resolve the active responsive preset key for a given viewport width.
 */
export function getBreakpointKey(width) {
  if (width <= coinConfig.breakpoints.mobileMax) return 'mobile';
  if (width <= coinConfig.breakpoints.tabletMax) return 'tablet';
  return 'desktop';
}
