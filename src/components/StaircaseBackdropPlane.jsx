import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { coinConfig } from '../config/coinConfig';
import { computeBackgroundRect, screenUvToWorld } from '../utils/coinPath';

useTexture.preload(coinConfig.assets.backgroundUrl);

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec4 texColor = texture2D(uMap, vUv);
    // Elliptical edge feather so the zoomed-out staircase dissolves seamlessly into dark burgundy
    vec2 centered = (vUv - vec2(0.5, 0.52)) / vec2(0.52, 0.50);
    float dist = length(centered);
    float edgeMask = smoothstep(1.0, 0.62, dist);
    gl_FragColor = vec4(texColor.rgb, texColor.a * uOpacity * edgeMask);
    #include <colorspace_fragment>
  }
`;

/**
 * Renders staircase-bg.webp on a 3D plane inside the shared R3F camera frustum
 * (`renderOrder=-10`, `depthWrite=false`, `depthTest=false`) so camera zooms,
 * pans, perspective shifts, and rolls affect both the staircase and 3D coin together.
 */
export function StaircaseBackdropPlane({
  config = coinConfig,
  preset,
  viewportWidth,
  viewportHeight,
}) {
  const texture = useTexture(config.assets.backgroundUrl);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }, [texture]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uOpacity: { value: config.animation.backgroundOpacity },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
  }, [texture, config.animation.backgroundOpacity]);

  useEffect(() => {
    material.uniforms.uOpacity.value = config.animation.backgroundOpacity;
  }, [material, config.animation.backgroundOpacity]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  const { position, width, height } = useMemo(() => {
    const planeZ = preset.background.planeZ ?? -0.15;
    const rect = computeBackgroundRect({
      viewportWidth,
      viewportHeight,
      imageAspect: config.assets.backgroundAspect,
      objectPosition: preset.background.objectPosition,
      fit: preset.background.fit || 'contain',
      backgroundScale: preset.background.scale ?? 1,
    });

    const topLeft = screenUvToWorld({
      sx: rect.left / Math.max(viewportWidth, 1),
      sy: rect.top / Math.max(viewportHeight, 1),
      z: planeZ,
      cameraPositionZ: preset.camera.position[2],
      fovDegrees: preset.camera.fov,
      viewportWidth,
      viewportHeight,
    });

    const bottomRight = screenUvToWorld({
      sx: (rect.left + rect.width) / Math.max(viewportWidth, 1),
      sy: (rect.top + rect.height) / Math.max(viewportHeight, 1),
      z: planeZ,
      cameraPositionZ: preset.camera.position[2],
      fovDegrees: preset.camera.fov,
      viewportWidth,
      viewportHeight,
    });

    return {
      position: [
        (topLeft.x + bottomRight.x) * 0.5,
        (topLeft.y + bottomRight.y) * 0.5,
        planeZ,
      ],
      width: Math.abs(bottomRight.x - topLeft.x),
      height: Math.abs(topLeft.y - bottomRight.y),
    };
  }, [preset, viewportWidth, viewportHeight, config.assets.backgroundAspect]);

  return (
    <mesh position={position} renderOrder={-10} frustumCulled={false} material={material}>
      <planeGeometry args={[width, height]} />
    </mesh>
  );
}
