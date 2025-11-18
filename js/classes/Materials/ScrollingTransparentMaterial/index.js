import { ShaderMaterial, FrontSide, Vector2 } from 'three'
import vertexShader from './vertex.glsl'
import fragmentShader from './fragment.glsl'

/**
 * Custom material for scrolling transparent objects
 * - Single-sided rendering (no back faces)
 * - Separate color and alpha maps
 * - Scrolls only the color map (not UV)
 */
class ScrollingTransparentMaterial extends ShaderMaterial {
  constructor(options = {}) {
    const {
      colorMap,      // THREE.Texture for color
      alphaMap,      // THREE.Texture for alpha/mask
      alphaMask,     // Optional: Second alpha map for masking
      opacity = 1.0, // Overall opacity
      scrollSpeed = { x: 0, y: 0 }, // Scroll speed per second
      useMask = false, // Whether to use alphaMask
    } = options

    super({
      uniforms: {
        uColorMap: { value: colorMap },
        uAlphaMap: { value: alphaMap },
        uAlphaMask: { value: alphaMask || alphaMap }, // Fallback to alphaMap if not provided
        uColorMapOffset: { value: new Vector2(0, 0) },
        uOpacity: { value: opacity },
        uUseMask: { value: useMask },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      side: FrontSide, // Render only front faces (no back faces)
      depthWrite: false, // Important for proper transparency blending
    })

    this.colorMap = colorMap
    this.alphaMap = alphaMap
    this.scrollSpeed = scrollSpeed
    this.currentOffset = { x: 0, y: 0 }
  }

  /**
   * Update scroll offset based on elapsed time
   * Call this in your animation loop
   */
  update(deltaTime) {
    if (!this.scrollSpeed) return

    // Update offset based on scroll speed
    this.currentOffset.x += this.scrollSpeed.x * deltaTime
    this.currentOffset.y += this.scrollSpeed.y * deltaTime

    // Wrap around to prevent overflow (optional, adjust based on your needs)
    if (this.currentOffset.x > 1.0) this.currentOffset.x -= 1.0
    if (this.currentOffset.y > 1.0) this.currentOffset.y -= 1.0
    if (this.currentOffset.x < -1.0) this.currentOffset.x += 1.0
    if (this.currentOffset.y < -1.0) this.currentOffset.y += 1.0

    // Update shader uniform
    this.uniforms.uColorMapOffset.value.set(
      this.currentOffset.x,
      this.currentOffset.y
    )
  }

  /**
   * Set scroll speed
   */
  setScrollSpeed(x, y) {
    this.scrollSpeed = { x, y }
  }

  /**
   * Set opacity
   */
  setOpacity(opacity) {
    this.uniforms.uOpacity.value = opacity
  }
}

export default ScrollingTransparentMaterial

