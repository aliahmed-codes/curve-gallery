import { MOTION } from "./config";

export default class Motion {
  static damp(current, target, dt, rate = MOTION.ease) {
    return current + (target - current) * (1 - Math.exp(-rate * dt));
  }

  static clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  static smooth(edge0, edge1, value) {
    const t = Motion.clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  static random(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
}
