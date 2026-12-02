uniform sampler2D uMap;
uniform vec4 uCrop;
uniform float uOpacity;
uniform float uShade;
uniform float uSheen;

varying vec2 vUv;

void main() {
  vec4 tex = texture2D(uMap, vUv * uCrop.xy + uCrop.zw);
  float amount = clamp(abs(uSheen) * 2.5, 0.0, 1.0);
  float band = pow(max(0.0, 1.0 - abs(vUv.x * 2.0 - 1.0 - uSheen)), 5.0) * 0.16 * amount;
  vec3 color = tex.rgb * uShade + band;

  gl_FragColor = vec4(color, uOpacity);

  #include <colorspace_fragment>
}
