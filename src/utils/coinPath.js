import * as THREE from 'three';

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const _tangent = new THREE.Vector3();
const _axle = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _facingQuat = new THREE.Quaternion();
const _rollQuat = new THREE.Quaternion();
const _localZ = new THREE.Vector3(0, 0, 1);

/**
 * Parses a CSS object-position string like "50% 54%" into [fx, fy] in [0, 1].
 */
export function parseObjectPosition(objectPosition = '50% 50%') {
  const parts = String(objectPosition).trim().split(/\s+/);
  const toRatio = (token, fallback) => {
    if (!token) return fallback;
    if (token === 'left' || token === 'top') return 0;
    if (token === 'center') return 0.5;
    if (token === 'right' || token === 'bottom') return 1;
    if (token.endsWith('%')) {
      const val = parseFloat(token);
      return Number.isFinite(val) ? val / 100 : fallback;
    }
    return fallback;
  };
  return [toRatio(parts[0], 0.5), toRatio(parts[1], 0.5)];
}

/**
 * Computes exact pixel position and dimensions for the background image under
 * `contain` or `cover` with optional zoom-out `backgroundScale`.
 */
export function computeBackgroundRect({
  viewportWidth,
  viewportHeight,
  imageAspect,
  objectPosition = '50% 50%',
  fit = 'contain',
  backgroundScale = 1,
}) {
  const safeH = Math.max(viewportHeight, 1);
  const safeW = Math.max(viewportWidth, 1);
  const viewportAspect = safeW / safeH;
  const [fx, fy] = parseObjectPosition(objectPosition);

  let baseW;
  let baseH;

  const fitByHeight =
    fit === 'contain' ? viewportAspect >= imageAspect : viewportAspect < imageAspect;

  if (fitByHeight) {
    baseH = safeH;
    baseW = safeH * imageAspect;
  } else {
    baseW = safeW;
    baseH = safeW / imageAspect;
  }

  const width = baseW * backgroundScale;
  const height = baseH * backgroundScale;
  const left = (safeW - width) * fx;
  const top = (safeH - height) * fy;

  return { left, top, width, height };
}

/**
 * Converts a normalized image coordinate (u, v) on the zoomed-out staircase backdrop
 * into normalized screen coordinates (sx, sy) where (0, 0) is top-left and (1, 1) is bottom-right.
 */
export function imageUvToScreenUv({
  u,
  v,
  viewportWidth,
  viewportHeight,
  imageAspect,
  objectPosition = '50% 50%',
  fit = 'contain',
  backgroundScale = 1,
}) {
  const safeH = Math.max(viewportHeight, 1);
  const safeW = Math.max(viewportWidth, 1);
  const { left, top, width, height } = computeBackgroundRect({
    viewportWidth: safeW,
    viewportHeight: safeH,
    imageAspect,
    objectPosition,
    fit,
    backgroundScale,
  });

  return {
    sx: (left + u * width) / safeW,
    sy: (top + v * height) / safeH,
  };
}

/**
 * Unprojects a normalized screen UV (sx, sy) at world depth `z` into 3D world coordinates
 * for a stationary PerspectiveCamera at [0, 0, cameraPositionZ].
 */
export function screenUvToWorld({
  sx,
  sy,
  z,
  cameraPositionZ,
  fovDegrees,
  viewportWidth,
  viewportHeight,
}) {
  const aspect = Math.max(viewportWidth, 1) / Math.max(viewportHeight, 1);
  const distance = Math.max(cameraPositionZ - z, 0.5);
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(fovDegrees * 0.5)) * distance;
  const halfWidth = halfHeight * aspect;

  const ndcX = sx * 2 - 1;
  const ndcY = 1 - sy * 2;

  return new THREE.Vector3(ndcX * halfWidth, ndcY * halfHeight, z);
}

/**
 * Builds one continuous, smooth CatmullRomCurve3 pathway along the staircase composition.
 * Treats the entire staircase as a unified flowing track without per-slab collisions.
 */
export function buildContinuousPathway({
  pathwayPoints,
  preset,
  viewportWidth,
  viewportHeight,
  imageAspect,
  arcLengthDivisions = 400,
}) {
  const coinRadius = preset.coin.scale;
  const fit = preset.background.fit || 'contain';
  const backgroundScale = preset.background.scale ?? 1;

  const worldControlPoints = pathwayPoints.map(({ u, v, z }) => {
    const { sx, sy } = imageUvToScreenUv({
      u,
      v,
      viewportWidth,
      viewportHeight,
      imageAspect,
      objectPosition: preset.background.objectPosition,
      fit,
      backgroundScale,
    });

    return screenUvToWorld({
      sx,
      sy,
      z,
      cameraPositionZ: preset.camera.position[2],
      fovDegrees: preset.camera.fov,
      viewportWidth,
      viewportHeight,
    });
  });

  const curve = new THREE.CatmullRomCurve3(worldControlPoints, false, 'centripetal', 0.5);
  curve.arcLengthDivisions = arcLengthDivisions;
  const totalLength = curve.getLength();

  return {
    curve,
    totalLength,
    coinRadius,
  };
}

/**
 * Evaluates the coin's center position and 3D quaternion orientation at progress `t` [0..1].
 *
 * Orientation physics:
 * - Facing orientation is locked to a fixed yaw angle (`fixedFacingYaw`, angled slightly
 *   toward the right side of the screen) so it never turns with the path tangent or camera.
 * - Rolling rotation `rollAngle = -travelledDistance / coinRadius` is applied around the
 *   coin's local face axle (+Z) before the fixed facing yaw, preserving pure physical rolling
 *   along the track.
 * - Position remains offset by +N * coinRadius so the circular edge rests smoothly on the
 *   continuous pathway surface.
 */
export function sampleContinuousCoinTransform(
  pathway,
  t,
  outPosition,
  outQuaternion,
  fixedFacingYaw = 0.42
) {
  const { curve, totalLength, coinRadius } = pathway;
  const clamped = THREE.MathUtils.clamp(t, 0, 1);

  curve.getPointAt(clamped, outPosition);
  curve.getTangentAt(clamped, _tangent).normalize();

  // Compute upright surface normal solely to keep the circular edge resting on the pathway
  _axle.crossVectors(_tangent, WORLD_UP);
  if (_axle.lengthSq() < 1e-6) {
    _axle.set(0, 0, 1);
  } else {
    _axle.normalize();
  }
  _normal.crossVectors(_axle, _tangent).normalize();
  outPosition.addScaledVector(_normal, coinRadius);

  // Lock facing direction slightly toward the right side of the screen (independent of path/camera)
  _facingQuat.setFromAxisAngle(WORLD_UP, fixedFacingYaw);

  // Pure physical rolling rotation coupled to travelled distance
  const travelledDistance = clamped * totalLength;
  const rollAngle = -travelledDistance / Math.max(coinRadius, 1e-4);
  _rollQuat.setFromAxisAngle(_localZ, rollAngle);

  outQuaternion.multiplyQuaternions(_facingQuat, _rollQuat);
}
