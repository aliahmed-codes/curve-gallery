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
        uOpacity: { value: 1 },
        uShade: { value: 1 },
        uSheen: { value: 0 },
        uBend: { value: 0 },
        uCurve: { value: curve },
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
}
