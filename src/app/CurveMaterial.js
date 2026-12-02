import * as THREE from "three";
import vertexShader from "./shaders/curve.vert.glsl?raw";
import fragmentShader from "./shaders/curve.frag.glsl?raw";

export default class CurveMaterial extends THREE.ShaderMaterial {
  constructor(map, { curve = 0, crop = [1, 1, 0, 0] } = {}) {
    super({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: map },
        uCrop: { value: new THREE.Vector4(...crop) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uOpacity: { value: 1 },
        uShade: { value: 1 },
        uSheen: { value: 0 },
        uBend: { value: 0 },
        uCurve: { value: curve },
        uTime: { value: 0 },
        uVelocity: { value: 0 },
        uHover: { value: 0 },
        uReveal: { value: 1 },
      },
    });
  }

  get map() {
    return this.uniforms.uMap.value;
  }

  setMap(map) {
    this.uniforms.uMap.value = map;
  }

  set(opacity, shade = 1, sheen = 0, bend = 0) {
    this.uniforms.uOpacity.value = opacity;
    this.uniforms.uShade.value = shade;
    this.uniforms.uSheen.value = sheen;
    this.uniforms.uBend.value = bend;
  }

  fx({ time, velocity = 0, hover = 0, reveal = 1, mouse = null }) {
    this.uniforms.uTime.value = time;
    this.uniforms.uVelocity.value = velocity;
    this.uniforms.uHover.value = hover;
    this.uniforms.uReveal.value = reveal;
    if (mouse) this.uniforms.uMouse.value.copy(mouse);
  }
}
