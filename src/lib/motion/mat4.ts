/**
 * The two 4x4 matrices the hero needs, in column-major order, with no
 * dependency. Pure functions with injected angles: the hero's frame loop calls
 * these every frame, and a unit test pins the values rather than trusting a
 * library that is no longer there to be trusted.
 */

export type Mat4 = Float32Array;
export type Vec3 = readonly [number, number, number];

/** Standard right-handed perspective projection, looking down -z. */
export function perspective(fovDegrees: number, aspect: number, near: number, far: number): Mat4 {
  const scale = 1 / Math.tan((fovDegrees * Math.PI) / 360);
  const out = new Float32Array(16);
  out[0] = scale / aspect;
  out[5] = scale;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

/**
 * `T(0, 0, -distance) * Ry * Rx * Rz`: the lattice is rotated about its own
 * origin and then pushed away from the camera, which stays at the origin.
 */
export function modelMatrix(rotX: number, rotY: number, rotZ: number, distance: number): Mat4 {
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const cz = Math.cos(rotZ);
  const sz = Math.sin(rotZ);

  // R = Ry * Rx * Rz, row by row before being written column-major.
  const r00 = cy * cz + sy * sx * sz;
  const r01 = -cy * sz + sy * sx * cz;
  const r02 = sy * cx;
  const r10 = cx * sz;
  const r11 = cx * cz;
  const r12 = -sx;
  const r20 = -sy * cz + cy * sx * sz;
  const r21 = sy * sz + cy * sx * cz;
  const r22 = cy * cx;

  const out = new Float32Array(16);
  out[0] = r00;
  out[1] = r10;
  out[2] = r20;
  out[4] = r01;
  out[5] = r11;
  out[6] = r21;
  out[8] = r02;
  out[9] = r12;
  out[10] = r22;
  out[14] = -distance;
  out[15] = 1;
  return out;
}

/** Column-major multiply, w included. Used by the tests. */
export function transformPoint(matrix: Mat4, point: Vec3): [number, number, number, number] {
  const [x, y, z] = point;
  return [
    matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],
    matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],
    matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14],
    matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15],
  ];
}
