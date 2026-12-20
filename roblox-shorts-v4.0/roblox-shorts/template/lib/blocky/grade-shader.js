export const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 0.94 }, lift: { value: 0.88 }, contrast: { value: 1.1 }, wb: { value: null }, shadowTint: { value: null }, amount: { value: 1 }, look: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, lift, contrast, amount; uniform vec3 wb, shadowTint; uniform int look; varying vec2 vUv;
    void main() { vec4 c = texture2D(tDiffuse, vUv); vec3 x = pow(clamp(c.rgb * wb, 0.0, 1.0), vec3(lift));   /* wb: white balance, the OG's clean daylight (measured: warm R-B +0.05, ours was +0.18) */
      float m = (x.r + x.g + x.b) / 3.0; x = ((m + (x - m) * sat) - 0.486) * contrast + 0.486;
      // Tone the mid-shadows while protecting pure black, skin highlights and signs.
      float luma = dot(x, vec3(0.2126,0.7152,0.0722));
      x += shadowTint * smoothstep(0.01,0.16,luma) * (1.0-smoothstep(0.23,0.66,luma));
      if (look > 0) { float l = dot(x, vec3(0.3, 0.59, 0.11)); vec3 L;
        if (look == 1) L = vec3(x.r * 0.5 + l * 0.08, x.g * 0.5 + l * 0.06, x.b * 0.78 + l * 0.2 + 0.055);
        else if (look == 2) L = vec3(l * 1.25 + 0.102, l * 0.07, l * 0.07);
        else if (look == 3) L = vec3((l - 0.463) * 1.12 + 0.494);
        else if (look == 4) L = vec3(l) + (x - l) * 0.22;
        else if (look == 5) L = vec3(x.r * 1.1 + 0.0235, x.g, x.b * 0.84);
        else L = vec3(x.r * 0.9, x.g * 0.98, x.b * 1.1 + 0.0235);
        x = mix(x, L, amount); }
      float r = length((vUv - 0.5) * 2.0) / 1.414; x *= 1.0 - 0.05 * pow(clamp((r - 0.45) / 0.55, 0.0, 1.0), 1.5);
      gl_FragColor = vec4(clamp(x, 0.0, 1.0), c.a); }`,
}
