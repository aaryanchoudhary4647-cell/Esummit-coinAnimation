import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { coinConfig } from '../config/coinConfig';
import { buildContinuousPathway, sampleContinuousCoinTransform } from '../utils/coinPath';

// Preload once at module scope so the GLB is never fetched repeatedly
useGLTF.preload(coinConfig.assets.modelUrl);

// Reusable scratch objects to eliminate per-frame allocations
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();

/**
 * Computes smooth Hermite entrance visibility [0..1] so the coin remains completely
 * hidden during the initial Hero view and enters smoothly when scrolling into Vision.
 */
function computeEntranceVisibility(progress, entranceConfig) {
  if (!entranceConfig) return 1;
  const start = entranceConfig.startProgress ?? 0.1;
  const end = entranceConfig.endProgress ?? 0.24;
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  const t = (progress - start) / Math.max(end - start, 1e-4);
  return t * t * (3 - 2 * t);
}

/**
 * LAYER 2 — ANIMATED COIN MODEL
 *
 * Rolls smoothly along one continuous CatmullRomCurve3 pathway representing the
 * staircase architecture. Facing orientation stays fixed slightly angled toward
 * the right side of the screen, while rolling rotation remains coupled strictly
 * to travelled distance: rollingAngle = -travelledDistance / coinRadius.
 * Hidden during Hero on initial load, entering smoothly as the user scrolls past Hero.
 */
export function CoinModel({
  config = coinConfig,
  preset,
  viewportWidth,
  viewportHeight,
  progressRef,
  targetProgressRef,
  reducedMotion = false,
  onReady,
}) {
  const gltf = useGLTF(config.assets.modelUrl);
  const groupRef = useRef(null);
  const materialsRef = useRef([]);

  // Center the coin geometry around (0, 0, 0) without altering materials or duplicating buffers
  const centerOffset = useMemo(() => {
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const center = new THREE.Vector3();
    box.getCenter(center);
    return [-center.x, -center.y, -center.z];
  }, [gltf]);

  // Enhance metallic response & relief readability while preserving existing GLB maps
  useEffect(() => {
    const tuning = config.materialTuning;
    const collected = [];

    gltf.scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];

      mats.forEach((mat) => {
        if (!mat || !mat.isMeshStandardMaterial) return;
        collected.push(mat);

        if (tuning) {
          const isFront = mat.name === 'MoodyAntiqueSilverFront' || Boolean(mat.normalMap);
          const target = isFront ? tuning.front : tuning.rimAndBack;
          if (target) {
            if (target.color) mat.color.set(target.color);
            if (typeof target.metalness === 'number') mat.metalness = target.metalness;
            if (typeof target.roughness === 'number') mat.roughness = target.roughness;
            if (typeof target.envMapIntensity === 'number') {
              mat.envMapIntensity = target.envMapIntensity;
            }
            if (mat.normalMap && typeof target.normalScale === 'number') {
              mat.normalScale.set(target.normalScale, target.normalScale);
            }
          }
        }

        if (mat.map) {
          mat.map.anisotropy = 8;
        }
        mat.depthWrite = true;
        mat.needsUpdate = true;
      });
    });

    materialsRef.current = collected;
  }, [gltf, config.materialTuning]);

  // Build one continuous smooth pathway across the zoomed-out staircase
  const pathway = useMemo(() => {
    return buildContinuousPathway({
      pathwayPoints: config.pathwayPoints,
      preset,
      viewportWidth,
      viewportHeight,
      imageAspect: config.assets.backgroundAspect,
      arcLengthDivisions: config.animation.arcLengthDivisions,
    });
  }, [
    config.pathwayPoints,
    config.assets.backgroundAspect,
    config.animation.arcLengthDivisions,
    preset,
    viewportWidth,
    viewportHeight,
  ]);

  const applyVisibilityAndPose = useCallback(
    (progress) => {
      const group = groupRef.current;
      if (!group) return;

      const fixedFacingYaw = config.animation.fixedFacingYaw ?? 0.42;
      sampleContinuousCoinTransform(pathway, progress, _pos, _quat, fixedFacingYaw);
      group.position.copy(_pos);
      group.quaternion.copy(_quat);

      const entrance = config.animation.entrance;
      const visibility = computeEntranceVisibility(progress, entrance);
      const isVisible = visibility > 0.002;
      group.visible = isVisible;

      const startScaleMul = entrance?.startScaleMultiplier ?? 0.82;
      const scaleMul = THREE.MathUtils.lerp(startScaleMul, 1, visibility);
      group.scale.setScalar(preset.coin.scale * scaleMul);

      const needsTransparent = visibility < 0.999;
      const mats = materialsRef.current;
      for (let i = 0; i < mats.length; i++) {
        const mat = mats[i];
        mat.opacity = visibility;
        if (mat.transparent !== needsTransparent) {
          mat.transparent = needsTransparent;
          mat.needsUpdate = true;
        }
      }
    },
    [pathway, config.animation.fixedFacingYaw, config.animation.entrance, preset.coin.scale]
  );

  // Set initial resting pose & Hero hidden state immediately before first paint
  useEffect(() => {
    applyVisibilityAndPose(progressRef.current || 0);
  }, [applyVisibilityAndPose, progressRef]);

  // Notify loading screen once GLB is mounted
  useEffect(() => {
    onReady?.();
  }, [onReady]);

  // Dispose GLTF GPU resources on permanent unmount
  useEffect(() => {
    return () => {
      gltf.scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if (!mat) return;
            mat.map?.dispose?.();
            mat.normalMap?.dispose?.();
            mat.roughnessMap?.dispose?.();
            mat.metalnessMap?.dispose?.();
            mat.dispose?.();
          });
        }
      });
    };
  }, [gltf]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const safeDelta = Math.min(delta, 0.05);
    const { scroll } = config.animation;
    const target = targetProgressRef ? targetProgressRef.current : 0;

    if (reducedMotion) {
      progressRef.current = target;
    } else {
      progressRef.current = THREE.MathUtils.damp(
        progressRef.current,
        target,
        scroll.lerpSpeed,
        safeDelta
      );
    }

    applyVisibilityAndPose(progressRef.current);
  });

  return (
    <group ref={groupRef} visible={false} scale={preset.coin.scale}>
      <group position={centerOffset}>
        <primitive object={gltf.scene} />
      </group>
    </group>
  );
}
