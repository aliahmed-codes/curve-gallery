uniform sampler2D uMap;
uniform vec4 uCrop;
uniform vec2 uMouse;
uniform float uOpacity;
uniform float uShade;
uniform float uSheen;
uniform float uTime;
uniform float uVelocity;
uniform float uHover;
uniform float uReveal;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

vec3 pick(vec2 uv) {
  return texture2D(uMap, clamp(uv, 0.0, 1.0) * uCrop.xy + uCrop.zw).rgb;
}

void main() {
  vec2 uv = vUv;
  float speed = clamp(abs(uVelocity), 0.0, 2.0);

  uv.y += sin(uv.x * 7.0 + uTime * 2.5) * 0.006 * speed;
  uv.x += sin(uv.y * 5.0 - uTime * 2.0) * 0.006 * speed;

  vec2 away = uv - uMouse;
  float dist = length(away);
  vec2 dir = dist > 0.0001 ? away / dist : vec2(0.0);
  float ripple = sin(dist * 46.0 - uTime * 7.0) * exp(-dist * 4.5) * uHover;
  uv += dir * ripple * 0.009;

  vec2 split = vec2(clamp(uVelocity, -2.0, 2.0) * 0.0055, 0.0) + dir * uHover * 0.0025;
  vec3 color = vec3(pick(uv + split).r, pick(uv).g, pick(uv - split).b);

  float n = noise(vUv * vec2(14.0, 8.0) + uTime * 0.15);
  float edge = uReveal * 1.25 - 0.125;
  float mask = 1.0 - smoothstep(edge - 0.06, edge + 0.06, n);
  float rim = clamp(1.0 - abs(n - edge) / 0.07, 0.0, 1.0) * (1.0 - uReveal) * 0.6;

  float amount = clamp(abs(uSheen) * 2.5, 0.0, 1.0);
  float band = pow(max(0.0, 1.0 - abs(vUv.x * 2.0 - 1.0 - uSheen)), 5.0) * 0.16 * amount;
  float grain = (hash(vUv * vec2(1280.0, 720.0) + fract(uTime) * 100.0) - 0.5) * 0.022;
  float vignette = mix(1.0, 0.82, smoothstep(0.55, 1.0, length(vUv - 0.5) * 1.5));

  color = color * uShade * vignette + band + grain + rim;

  gl_FragColor = vec4(color, uOpacity * mask);

  #include <colorspace_fragment>
}
