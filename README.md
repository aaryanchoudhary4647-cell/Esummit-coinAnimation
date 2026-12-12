# E-Summit '27 — Standalone 3D Scroll-Based Coin Animation

A standalone React + Three.js (`@react-three/fiber`, `@react-three/drei`) + GSAP ScrollTrigger experience featuring a zoomed-out futuristic staircase backdrop, scroll-driven cinematic camera movements, and a 3D silver coin rolling physically along the continuous pathway behind full-screen editorial content.

---

## Installation

```bash
cd esummit27-3d-coin-animation
npm install
```

## Running Locally

Start the Vite development server:

```bash
npm run dev
```

Build the production bundle:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## Project Structure

```text
esummit27-3d-coin-animation/
├── public/
│   └── assets/
│       ├── staircase-bg.webp       # Static staircase backdrop (16:9)
│       └── silver-coin.glb         # 3D antique silver coin GLB model
├── src/
│   ├── components/
│   │   ├── CoinBackground.jsx      # Layer 1: Dark burgundy void + WebGL-off fallback
│   │   ├── StaircaseBackdropPlane.jsx # Shared-camera 3D textured staircase plane
│   │   ├── CoinCanvas.jsx          # Layer 2: Unified R3F Canvas, CameraRig & lighting
│   │   ├── CoinModel.jsx           # GLTF loader, centering pivot & tangent-aligned rolling
│   │   ├── CoinSceneExperience.jsx # Reusable wrapper combining background + camera + coin
│   │   ├── LoadingScreen.jsx       # Preloader shown until GLB & texture are mounted
│   │   ├── Navigation.jsx          # Layer 3: Fixed header navigation
│   │   ├── HeroSection.jsx         # Layer 3: Section 1 (Hero)
│   │   ├── VisionSection.jsx       # Layer 3: Section 2 (Vision)
│   │   ├── InnovationSection.jsx   # Layer 3: Section 3 (Innovation)
│   │   ├── ImpactSection.jsx       # Layer 3: Section 4 (Impact)
│   │   └── FinalSection.jsx        # Layer 3: Section 5 (Final CTA & footer)
│   ├── config/
│   │   └── coinConfig.js           # Central configuration for pathway, camera keyframes & scale
│   ├── hooks/
│   │   ├── useCoinScroll.js        # GSAP ScrollTrigger coin progress tracker (ref-based)
│   │   ├── useCameraScroll.js      # GSAP ScrollTrigger cinematic camera keyframe timeline
│   │   └── useViewportPreset.js    # Responsive breakpoint, DPR & reduced-motion hook
│   ├── utils/
│   │   └── coinPath.js             # Continuous CatmullRomCurve3 & tangent-aligned rolling math
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── package.json
└── README.md
```

---

## Architecture & Cinematic Camera

1. **Unified 3D Camera Frustum (`StaircaseBackdropPlane.jsx` + `CoinCanvas.jsx`)**:
   Both the zoomed-out staircase (`StaircaseBackdropPlane`) and the rolling 3D coin (`CoinModel`) live inside the same React Three Fiber `<Canvas>` under one `PerspectiveCamera`. When the camera zooms, pans, shifts viewing angle, or rolls, both staircase and coin transform in exact perspective lockstep with natural depth parallax.
2. **Scroll-Driven Camera Choreography (`useCameraScroll.js`)**:
   A GSAP timeline scrubbed by `ScrollTrigger` animates a mutable `targetCameraRef` (`posX, posY, posZ, targetX, targetY, targetZ, fov, roll`) through section keyframes with `sine.inOut` easing. Inside `CameraRig`, `THREE.MathUtils.damp` smoothly interpolates the active camera each frame with zero React re-renders. Responsive intensity multipliers (`desktop: 1.0`, `tablet: 0.65`, `mobile: 0.35`) restrain camera motion on smaller screens and pause it when `prefers-reduced-motion` is enabled.
3. **Tangent-Aligned Physical Coin Rolling (`coinPath.js` + `CoinModel.jsx`)**:
   `pathwayPoints` form one smooth centripetal `THREE.CatmullRomCurve3`. The coin aligns with the path tangent, keeps its circular edge on the surface, turns along the 3D curvature rather than locking to the camera, and rolls by `-travelledDistance / coinRadius`.
4. **Full-Screen Content Layer (`z-20+`)**:
   All five content sections and navigation sit above the `pointer-events-none` background canvas and subtle atmospheric vignette (`z-[15]`).

---

## Adjusting Camera Keyframes, Pathway, and Speed

Edit `src/config/coinConfig.js`:

- **Cinematic Camera Keyframes**: Edit `cameraAnimation.keyframes` (`at`, `position`, `target`, `fov`, `roll`), `cameraAnimation.scrub`, `cameraAnimation.lerpSpeed`, and per-breakpoint `cameraAnimation.intensity`.
- **Continuous Pathway Control Points**: Edit `pathwayPoints` (`u`, `v`, `z`).
- **Zoomed-Out Staircase Scale & Alignment**: Edit `presets.<desktop|tablet|mobile>.background.scale` and `objectPosition`.
- **Background Dimming**: Adjust `animation.backgroundOpacity` (`0..1`).
- **Coin Size / Rolling Radius**: Edit `presets.<desktop|tablet|mobile>.coin.scale`.

---

## Reusing the Experience in Another React Project

1. Copy `public/assets/silver-coin.glb`, `public/assets/staircase-bg.webp`, and `src/config/`, `src/hooks/`, `src/utils/`, plus `CoinBackground.jsx`, `StaircaseBackdropPlane.jsx`, `CoinCanvas.jsx`, `CoinModel.jsx`, `CoinSceneExperience.jsx`, and `LoadingScreen.jsx`.
2. Install peer dependencies: `three`, `@react-three/fiber`, `@react-three/drei`, and `gsap`.
3. Render `<CoinSceneExperience />` behind your scrollable `<main>` sections:

```jsx
import { useRef } from 'react';
import { CoinSceneExperience } from './components/CoinSceneExperience';
import { coinConfig } from './config/coinConfig';

export function MyPage() {
  const containerRef = useRef(null);

  return (
    <div ref={containerRef} className="relative min-h-screen">
      <CoinSceneExperience
        scrollContainerRef={containerRef}
        config={coinConfig}
        showLoader={true}
      />

      <main className="relative z-20">
        {/* Any number of your own sections */}
      </main>
    </div>
  );
}
```
