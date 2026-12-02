uniform float uBend;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);

  if (abs(uBend) > 0.0001) {
    float angle = world.y * uBend;
    world.y = sin(angle) / uBend;
    world.z += (cos(angle) - 1.0) / uBend;
  }

  gl_Position = projectionMatrix * viewMatrix * world;
}
