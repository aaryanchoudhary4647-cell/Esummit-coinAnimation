import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { coinConfig } from '../config/coinConfig';
import { TRAVEL, clamp, smoothstep, surfaceY } from '../utils/slabPath';

useGLTF.preload(coinConfig.assets.modelUrl);

const REST_Z = -1;
const START_Z = 9;
const ROLL = 1; // 0 keeps the lettering level

/** Hidden in the hero, rolls in along the path, then keeps rolling while the path flows under it. */
export function CoinModel({ config = coinConfig, progressRef }) {
  const { scene } = useGLTF(config.assets.modelUrl);
  const root = useRef(null);
  const roll = useRef(null);
  const offset = useMemo(
    () => new THREE.Box3().setFromObject(scene).getCenter(new THREE.Vector3()).negate(),
    [scene]
  );

  useEffect(() => {
    const t = config.materialTuning;
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const mat = o.material;
      const v = mat.normalMap ? t.front : t.rimAndBack;
      mat.color.set(v.color);
      mat.metalness = 0.95;
      mat.roughness = v.roughness;
      mat.envMapIntensity = 1.9;
      mat.normalScale?.set(0.35, 0.35);
    });
  }, [scene, config]);

  useFrame(() => {
    const p = clamp(progressRef?.current ?? 0, 0, 1);
    root.current.visible = p > 0.07;
    const z = THREE.MathUtils.lerp(START_Z, REST_Z, smoothstep(0.07, 0.24, p));
    // Rest exactly on whichever slabs the rim touches
    let y = -Infinity;
    for (let d = -0.95; d <= 0.96; d += 0.19) y = Math.max(y, surfaceY(z + d, p) + Math.sqrt(1 - d * d));
    root.current.position.set(0, y, z);
    roll.current.rotation.z = -ROLL * (p * TRAVEL + START_Z - z); // radius is 1
  });

  return (
    <group ref={root} visible={false} rotation={[0, Math.PI / 2, 0]}>
      <group ref={roll}>
        <group position={offset}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}
