uniform sampler2D uColorMap;
uniform sampler2D uAlphaMap;
uniform sampler2D uAlphaMask;  // Optional second alpha map for masking
uniform vec2 uColorMapOffset;
uniform float uOpacity;
uniform bool uUseMask;  // Whether to use the second alpha map as mask

varying vec2 vUv;

void main() {
  // Sample color map with offset (scrolling effect)
  vec2 colorUv = vUv + uColorMapOffset;
  vec4 color = texture2D(uColorMap, colorUv);
  
  // Sample alpha map without offset (static mask)
  vec4 alphaSample = texture2D(uAlphaMap, vUv);
  
  // If using mask, multiply alpha by mask
  float finalAlpha = alphaSample.a;
  if (uUseMask) {
    vec4 maskSample = texture2D(uAlphaMask, vUv);
    finalAlpha *= maskSample.a;
  }
  
  // Multiply alpha by opacity uniform for overall transparency control
  finalAlpha *= uOpacity;
  
  // Discard fully transparent pixels for better performance
  if (finalAlpha < 0.01) {
    discard;
  }
  
  gl_FragColor = vec4(color.rgb, finalAlpha);
}
