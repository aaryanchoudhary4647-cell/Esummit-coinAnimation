/**
 * Central configuration for the Coin-on-Wave 3D Architectural Staircase Experience.
 */
export const coinConfig = {
  assets: {
    modelUrl: '/assets/silver-coin.glb',
    slabPathUrl: '/assets/undulating-neon-stair-path.glb',
  },

  breakpoints: {
    mobileMax: 767,
    tabletMax: 1199,
  },

  animation: {
    scroll: {
      scrub: 0.5,
    },
  },

  /**
   * Predominantly black architectural staircase with thin neon-pink illuminated edges.
   */
  slabTheme: {
    topTread: {
      color: '#08080B',
      metalness: 0.35,
      roughness: 0.44,
      envMapIntensity: 0.35,
    },
    riser: {
      color: '#030305',
      metalness: 0.28,
      roughness: 0.48,
      envMapIntensity: 0.22,
    },
    sideCharcoal: {
      color: '#111014',
      metalness: 0.25,
      roughness: 0.5,
      envMapIntensity: 0.25,
    },
    neonEdge: {
      color: '#FF2D9A',
      emissive: '#FF168A',
      emissiveIntensity: 2.05,
      metalness: 0.1,
      roughness: 0.2,
    },
    sceneBackground: '#050207',
    fogNear: 22.0,
    fogFar: 44.0,
    bloom: {
      strength: 0.3,
      radius: 0.36,
      threshold: 0.96,
    },
  },

  /**
   * Reference low three-quarter camera composition + screen-space viewOffset settling.
   */
  camera: {
    position: [20.04, 5.5, 12.74],
    lookAt: [0, -1.72, 0],
    fov: 35,
    initialScreenPos: [0.66, 0.33],
    settledScreenPos: [0.54, 0.42],
    settleEndProgress: 0.48,
  },

  /**
   * Isolated lighting rigs:
   * - coin (Layer 1): neutral-white studio rig positioned relative to camera (8.26, 3.82, 6.00)
   * - slab (Layer 0): subtle pink rim & spill on black staircase
   */
  lighting: {
    coin: {
      ambientIntensity: 0.22,
      keyLight: {
        position: [9.5, 8.5, 3.5],
        intensity: 3.1,
        color: '#ffffff',
      },
      grazingLight: {
        position: [5.2, 4.0, -7.5],
        intensity: 2.1,
        color: '#f4f8ff',
      },
      fillLight: {
        position: [2.5, 1.5, 9.5],
        intensity: 1.5,
        color: '#e6ecf6',
      },
      rimLight: {
        position: [-6.5, 5.5, -4.0],
        intensity: 4.2,
        color: '#ffffff',
      },
    },
    slab: {
      ambientIntensity: 0.1,
      ambientColor: '#12040c',
      pinkRimNearLeft: {
        position: [-2.0, 4.5, 8.0],
        intensity: 2.0,
        color: '#FF168A',
        distance: 28,
        decay: 1.5,
      },
      pinkRimFarRight: {
        position: [2.5, 5.0, -10.0],
        intensity: 2.2,
        color: '#FF2D9A',
        distance: 28,
        decay: 1.5,
      },
      coolOverhead: {
        position: [6.0, 9.0, 4.0],
        intensity: 0.42,
        color: '#cbd5e1',
      },
    },
  },

  /**
   * Polished silver / platinum coin material tuning (#C8CBCD base, metalness 1.0, roughness 0.20-0.28).
   */
  materialTuning: {
    front: {
      color: '#dfe3e6',
      metalness: 1.0,
      roughness: 0.3,
      normalScale: 0.6,
      envMapIntensity: 1.75,
    },
    rimAndBack: {
      color: '#c8cbcd',
      metalness: 1.0,
      roughness: 0.22,
      envMapIntensity: 1.85,
    },
  },

  performance: {
    dpr: {
      desktop: [1, 1.5],
      tablet: [1, 1.5],
      mobile: [1, 1],
    },
  },

  presets: {
    desktop: {
      camera: {
        position: [9.6, 2.93, 3.9],
        fov: 30,
      },
      coin: {
        scale: 1,
      },
    },
    tablet: {
      camera: {
        position: [9.6, 2.93, 3.9],
        fov: 30,
      },
      coin: {
        scale: 1,
      },
    },
    mobile: {
      camera: {
        position: [9.6, 2.93, 3.9],
        fov: 30,
      },
      coin: {
        scale: 1,
      },
    },
  },
};

export function getBreakpointKey(width) {
  if (width <= coinConfig.breakpoints.mobileMax) return 'mobile';
  if (width <= coinConfig.breakpoints.tabletMax) return 'tablet';
  return 'desktop';
}
