import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { coinConfig } from '../config/coinConfig';
import { clamp, surfaceY } from '../utils/slabPath';

useGLTF.preload(coinConfig.assets.slabPathUrl);

const m = new THREE.Matrix4();

const slabVert = `
varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){
  vP = position; vN = normal;
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const slabFrag = `
varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 d = vec3(2.7, 8.0, 0.12) - abs(vP);
  vec3 a = abs(vN);
  float e = a.x > 0.5 ? min(d.y, d.z) : a.y > 0.5 ? min(d.x, d.z) : min(d.x, d.y);
  float fall = exp(-(8.0 - vP.y) * 0.3);
  float focus = 0.3 + 0.7 * exp(-pow((vW.z + 2.6) / 6.0, 2.0));
  vec3 pink = vec3(1.0, 0.03, 0.34);
  vec3 c = vec3(0.028, 0.0, 0.01) + pink * (a.y > 0.5 ? 0.32 * focus * focus : a.z > 0.5 ? 0.1 * fall * focus : 0.04 * fall);
  float line = 1.0 - smoothstep(0.006, 0.008 + fwidth(e) * 1.3, e);
  c = mix(c, pink, clamp(exp(-e * 26.0) * 0.3 * fall * focus + line * (0.2 + 0.8 * fall) * focus, 0.0, 1.0));
  c = mix(c, vec3(1.0, 0.72, 0.8), line * fall * pow(focus, 4.0) * 0.8);
  gl_FragColor = vec4(c, 1.0);
}`;

const haloVert = `
varying vec2 vUv; varying float vZ;
void main(){
  vUv = uv;
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vZ = w.z;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const haloFrag = `
varying vec2 vUv; varying float vZ;
void main(){
  float a = pow(1.0 - vUv.y, 2.5) * sin(vUv.x * 3.14159);
  gl_FragColor = vec4(1.0, 0.02, 0.34, a * 0.08 * exp(-pow((vZ + 2.0) / 9.0, 2.0)));
}`;

/** Neon stairs: two instanced draw calls, no lights or post-processing. */
export function SlabPathwayModel({ config = coinConfig, progressRef }) {
  const { scene } = useGLTF(config.assets.slabPathUrl);
  // Slab shape and spacing come from the model
  const { geometry, zs } = useMemo(() => {
    const slabs = [];
    scene.traverse((o) => { if (/^Slab_\d+$/.test(o.name)) slabs.push(o); });
    const parts = [];
    slabs[0].traverse((o) => { if (o.isMesh) parts.push(o.geometry.clone()); });
    return {
      geometry: mergeGeometries(parts).translate(0, 8, 0), // the shader expects a centred slab
      zs: slabs.map((s) => s.position.z),
    };
  }, [scene]);

  const group = useRef(null);
  const solid = useRef(null);
  const halo = useRef(null);

  useFrame(() => {
    const p = clamp(progressRef?.current ?? 0, 0, 1);

    for (let i = 0; i < zs.length; i++) {
      const z = zs[i];
      const y = surfaceY(z, p);
      solid.current.setMatrixAt(i, m.makeTranslation(0, y - 8, z));
      halo.current.setMatrixAt(i, m.makeTranslation(0, y + 1.0, z));
    }
    solid.current.instanceMatrix.needsUpdate = true;
    halo.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={solid} args={[geometry, null, zs.length]} frustumCulled={false}>
        <shaderMaterial vertexShader={slabVert} fragmentShader={slabFrag} />
      </instancedMesh>
      <instancedMesh ref={halo} args={[null, null, zs.length]} frustumCulled={false}>
        <planeGeometry args={[5.4, 2.0]} />
        <shaderMaterial
          vertexShader={haloVert}
          fragmentShader={haloFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}
