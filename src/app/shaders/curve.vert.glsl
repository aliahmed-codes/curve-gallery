uniform float uBend;
uniform float uCurve;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 p = position;

  if (uCurve > 0.0001) {
    float arc = p.x * uCurve;
    p.x = sin(arc) / uCurve;
    p.z += (1.0 - cos(arc)) / uCurve;
  }

  vec4 world = modelMatrix * vec4(p, 1.0);

  if (abs(uBend) > 0.0001) {
    float angle = world.y * uBend;
    world.y = sin(angle) / uBend;
    world.z += (cos(angle) - 1.0) / uBend;
  }

  gl_Position = projectionMatrix * viewMatrix * world;
}
