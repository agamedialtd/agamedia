/**
 * The hero pulse travels the accent path in the poster:
 * M120 160 -> 280 320 -> 440 160. The dot is drawn at (280, 320), so each entry
 * is the offset from that start point, in SVG user units. Transform-only, so it
 * stays inside the motion rules.
 */
export const HERO_PULSE_SVG_OFFSETS: readonly (readonly [number, number])[] = [
  [-160, 0],
  [0, -160],
  [160, 0],
  [0, 160],
];
