import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { coinConfig } from '../config/coinConfig';
import { CoinModel } from './CoinModel';
import { SlabPathwayModel } from './SlabPathwayModel';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFallback?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

/**
 * Evaluates exact reference camera pose (8.26, 3.82, 6.00 -> lookAt 0, 1.84, 0, fov 30)
 * and screen-space viewOffset settling from (0.66, 0.33) -> (0.54, 0.42) over p [0..0.48],
 * holding completely still from p [0.48..1.00].
 *
 * On narrow/portrait viewports, centers the coin horizontally and pulls the camera back
 * along its look ray so the entire coin and wave remain visible without exposing slab bottoms.
 */
function CameraRig({ cameraConfig }) {
  const { camera, size } = useThree();
  useFrame(() => {
    const { width: w, height: h } = size;
    // Behaves like CSS "cover" on a 16:9 composition, anchored to the bottom
    const portrait = w < h;
    const fw = portrait ? w * 2 : Math.max(w, (h * 16) / 9);
    const fh = (fw * 9) / 16;
    const x = portrait ? fw * 0.57 - w / 2 : (fw - w) / 2;
    camera.position.set(...cameraConfig.position);
    camera.lookAt(...cameraConfig.lookAt);
    camera.fov = cameraConfig.fov;
    camera.aspect = fw / (fh * 1.932);
    camera.setViewOffset(fw, fh * 1.932, x, fh - h, w, h);
    camera.updateProjectionMatrix();
  });
  return null;
}

function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[8, 6, 2]} intensity={3} />
      <directionalLight position={[-3, 1, -6]} intensity={1} color="#ff5a8c" />
      <Environment resolution={128} frames={1}>
        <mesh scale={50}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color="#77606a" side={THREE.BackSide} />
        </mesh>
        <Lightformer intensity={2.5} position={[6, 5, 4]} scale={[7, 5, 1]} target={[0, 1.8, 0]} />
        <Lightformer intensity={1.4} position={[5, 1, -6]} scale={[5, 6, 1]} target={[0, 1.8, 0]} />
        <Lightformer intensity={0.6} color="#ff5a8c" position={[2, -4, 3]} scale={[9, 3, 1]} target={[0, 1.8, 0]} />
      </Environment>
    </>
  );
}

function SceneReadyNotifier({ onReady }) {
  useEffect(() => {
    onReady?.();
    invalidate();
  }, [onReady]);
  return null;
}

function WebGLFallbackNotice() {
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-10 rounded-full border border-pink-500/30 bg-black/60 px-4 py-2 text-xs tracking-wider text-pink-200/80 backdrop-blur-md">
      3D view paused (WebGL unavailable)
    </div>
  );
}

/**
 * Fixed full-viewport React Three Fiber Canvas hosting the stationary silver coin
 * and vertical-wave black/neon-pink staircase under one unified camera.
 */
export function CoinCanvas({
  config = coinConfig,
  dpr,
  progressRef,
  webglSupported = true,
  onFallback,
  onReady,
}) {
  const [fallbackActive, setFallbackActive] = useState(!webglSupported);

  useEffect(() => {
    if (!webglSupported) {
      onReady?.();
    }
  }, [webglSupported, onReady]);

  if (!webglSupported || fallbackActive) {
    return <WebGLFallbackNotice />;
  }

  return (
    <SceneErrorBoundary
      onFallback={() => {
        setFallbackActive(true);
        onFallback?.();
        onReady?.();
      }}
      fallback={<WebGLFallbackNotice />}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10">
        <Canvas
          dpr={dpr}
          shadows={false}
          frameloop="demand"
          camera={{
            position: config.camera.position,
            fov: config.camera.fov,
            near: 0.1,
            far: 80,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          style={{ pointerEvents: 'none' }}
        >

          <CameraRig cameraConfig={config.camera} />

          <SceneLighting />

          <Suspense fallback={null}>
            <SlabPathwayModel config={config} progressRef={progressRef} />

            <CoinModel
              config={config}
              progressRef={progressRef}
            />

            <SceneReadyNotifier onReady={onReady} />
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
