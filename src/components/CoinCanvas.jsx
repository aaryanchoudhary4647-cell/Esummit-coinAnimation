import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { coinConfig } from '../config/coinConfig';
import { checkWebGLSupport } from '../hooks/useViewportPreset';
import { CoinModel } from './CoinModel';
import { StaircaseBackdropPlane } from './StaircaseBackdropPlane';

const _lookAtTarget = new THREE.Vector3();

/**
 * ErrorBoundary so an unexpected Three.js/GLB error never crashes the entire page.
 */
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
 * Animates the PerspectiveCamera smoothly toward the GSAP-scrubbed camera target ref
 * (position, lookAt target, FOV zoom, and restrained camera roll) with zero React re-renders.
 */
function CameraRig({ targetCameraRef, restingCamera, lerpSpeed = 5.5, reducedMotion = false }) {
  const { camera } = useThree();
  const currentRef = useRef({
    posX: restingCamera.position[0],
    posY: restingCamera.position[1],
    posZ: restingCamera.position[2],
    targetX: 0,
    targetY: 0,
    targetZ: 0,
    fov: restingCamera.fov,
    roll: 0,
  });

  // Snap to resting/initial pose on mount or preset change
  useEffect(() => {
    const target = targetCameraRef?.current;
    const init = target || {
      posX: restingCamera.position[0],
      posY: restingCamera.position[1],
      posZ: restingCamera.position[2],
      targetX: 0,
      targetY: 0,
      targetZ: 0,
      fov: restingCamera.fov,
      roll: 0,
    };

    Object.assign(currentRef.current, init);
    camera.position.set(init.posX, init.posY, init.posZ);
    _lookAtTarget.set(init.targetX, init.targetY, init.targetZ);
    camera.lookAt(_lookAtTarget);
    if (init.roll) camera.rotateZ(init.roll);
    if ('fov' in camera && Math.abs(camera.fov - init.fov) > 0.001) {
      camera.fov = init.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, restingCamera, targetCameraRef]);

  useFrame((_, delta) => {
    const target = targetCameraRef?.current;
    if (!target) return;

    const cur = currentRef.current;
    const safeDelta = Math.min(delta, 0.05);

    if (reducedMotion) {
      Object.assign(cur, target);
    } else {
      cur.posX = THREE.MathUtils.damp(cur.posX, target.posX, lerpSpeed, safeDelta);
      cur.posY = THREE.MathUtils.damp(cur.posY, target.posY, lerpSpeed, safeDelta);
      cur.posZ = THREE.MathUtils.damp(cur.posZ, target.posZ, lerpSpeed, safeDelta);
      cur.targetX = THREE.MathUtils.damp(cur.targetX, target.targetX, lerpSpeed, safeDelta);
      cur.targetY = THREE.MathUtils.damp(cur.targetY, target.targetY, lerpSpeed, safeDelta);
      cur.targetZ = THREE.MathUtils.damp(cur.targetZ, target.targetZ, lerpSpeed, safeDelta);
      cur.fov = THREE.MathUtils.damp(cur.fov, target.fov, lerpSpeed, safeDelta);
      cur.roll = THREE.MathUtils.damp(cur.roll, target.roll, lerpSpeed, safeDelta);
    }

    camera.position.set(cur.posX, cur.posY, cur.posZ);
    _lookAtTarget.set(cur.targetX, cur.targetY, cur.targetZ);
    camera.lookAt(_lookAtTarget);

    if (Math.abs(cur.roll) > 1e-5) {
      camera.rotateZ(cur.roll);
    }

    if ('fov' in camera && Math.abs(camera.fov - cur.fov) > 0.002) {
      camera.fov = cur.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

/**
 * Controlled studio lighting rig + rich 1-frame procedural environment reflection dome
 * so the polished silver coin displays crisp highlights, clear shadows, and legible
 * engraved lettering without washing out the background or using shadow maps.
 */
function MetallicLighting({ lighting }) {
  return (
    <>
      <ambientLight intensity={lighting.ambientIntensity} color="#d8e0ef" />

      {/* A. Key Light — illuminates front face & raised lettering */}
      <directionalLight
        position={lighting.keyLight.position}
        intensity={lighting.keyLight.intensity}
        color={lighting.keyLight.color}
      />

      {/* Grazing Relief Light — skims across the surface to reveal engraved details */}
      {lighting.grazingLight && (
        <directionalLight
          position={lighting.grazingLight.position}
          intensity={lighting.grazingLight.intensity}
          color={lighting.grazingLight.color}
        />
      )}

      {/* B. Fill Light — preserves shadow-side details */}
      {lighting.fillLight && (
        <directionalLight
          position={lighting.fillLight.position}
          intensity={lighting.fillLight.intensity}
          color={lighting.fillLight.color}
        />
      )}

      {/* C. Rim Lights — sharp metallic edge outline + subtle magenta staircase bounce */}
      {lighting.rimLight && (
        <directionalLight
          position={lighting.rimLight.position}
          intensity={lighting.rimLight.intensity}
          color={lighting.rimLight.color}
        />
      )}

      <pointLight
        position={lighting.magentaRimLight.position}
        intensity={lighting.magentaRimLight.intensity}
        color={lighting.magentaRimLight.color}
        distance={20}
        decay={1.4}
      />

      {/* D. Studio Environment Map — broad mid-tone silver fill + crisp specular strips */}
      <Environment resolution={256} frames={1}>
        {/* Soft studio enclosure so high-metalness surfaces reflect rich silver instead of black */}
        <mesh scale={30}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color="#2c3240" side={THREE.BackSide} />
        </mesh>

        {/* Overhead softbox */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffffff"
          position={[0, 7, 3]}
          rotation={[Math.PI / 2.6, 0, 0]}
          scale={[10, 5, 1]}
        />

        {/* Front-left key reflection strip */}
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#f4f8ff"
          position={[-6, 3, 6]}
          scale={[5, 8, 1]}
          target={[0, 0, 0]}
        />

        {/* Front-right fill reflection panel */}
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#d5dff2"
          position={[6, 1, 5]}
          scale={[6, 7, 1]}
          target={[0, 0, 0]}
        />

        {/* Top-edge specular ring */}
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#ffffff"
          position={[0, 5, -4]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={7}
        />

        {/* Subtle magenta staircase bounce along lower rim */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ff2e7a"
          position={[3, -5, 2]}
          scale={[10, 3, 1]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}

/**
 * Fires once all Suspense-suspended assets (GLB + staircase texture) have mounted.
 */
function SceneReadyNotifier({ onReady }) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return null;
}

/**
 * Graceful fallback badge if WebGL is unavailable on the user's device.
 */
function WebGLFallbackNotice() {
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-10 rounded-full border border-pink-500/30 bg-black/60 px-4 py-2 text-xs tracking-wider text-pink-200/80 backdrop-blur-md">
      3D view paused (WebGL unavailable)
    </div>
  );
}

/**
 * Fixed full-viewport React Three Fiber Canvas hosting both the staircase backdrop
 * plane and the 3D rolling silver coin under one unified cinematic camera.
 */
export function CoinCanvas({
  config = coinConfig,
  preset,
  dpr,
  viewportWidth,
  viewportHeight,
  progressRef,
  targetProgressRef,
  targetCameraRef,
  reducedMotion = false,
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
          camera={{
            position: preset.camera.position,
            fov: preset.camera.fov,
            near: 0.1,
            far: 50,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          style={{ pointerEvents: 'none' }}
        >
          <CameraRig
            targetCameraRef={targetCameraRef}
            restingCamera={preset.camera}
            lerpSpeed={config.cameraAnimation?.lerpSpeed ?? 5.5}
            reducedMotion={reducedMotion}
          />

          <MetallicLighting lighting={config.lighting} />

          <Suspense fallback={null}>
            <StaircaseBackdropPlane
              config={config}
              preset={preset}
              viewportWidth={viewportWidth}
              viewportHeight={viewportHeight}
            />

            <CoinModel
              config={config}
              preset={preset}
              viewportWidth={viewportWidth}
              viewportHeight={viewportHeight}
              progressRef={progressRef}
              targetProgressRef={targetProgressRef}
              reducedMotion={reducedMotion}
            />

            <SceneReadyNotifier onReady={onReady} />
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
