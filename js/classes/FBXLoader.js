import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import ScrollingTransparentMaterial from './Materials/ScrollingTransparentMaterial'

/**
 * Utility class to load FBX models and apply scrolling transparent materials
 */
class FBXModelLoader {
  constructor() {
    this.loader = new FBXLoader()
  }

  /**
   * Load an FBX model and apply scrolling transparent material
   * 
   * @param {string} modelPath - Path to FBX file
   * @param {Object} textureOptions - Texture configuration
   * @param {string} textureOptions.colorMapPath - Path to color texture
   * @param {string} textureOptions.alphaMapPath - Path to alpha/mask texture
   * @param {Object} materialOptions - Material options
   * @param {number} materialOptions.opacity - Opacity (0-1)
   * @param {Object} materialOptions.scrollSpeed - Scroll speed {x, y} per second
   * @returns {Promise<THREE.Group>} Loaded FBX model group
   */
  async loadWithScrollingMaterial(modelPath, textureOptions, materialOptions = {}) {
    const {
      colorMapPath,
      alphaMapPath,
    } = textureOptions

    const {
      opacity = 1.0,
      scrollSpeed = { x: 0, y: 0 },
    } = materialOptions

    // Load textures
    const textureLoader = new THREE.TextureLoader()
    
    const colorMap = await new Promise((resolve, reject) => {
      textureLoader.load(
        colorMapPath,
        resolve,
        undefined,
        reject
      )
    })

    const alphaMap = await new Promise((resolve, reject) => {
      textureLoader.load(
        alphaMapPath,
        resolve,
        undefined,
        reject
      )
    })

    // Configure textures
    colorMap.wrapS = THREE.RepeatWrapping
    colorMap.wrapT = THREE.RepeatWrapping
    colorMap.flipY = false // FBX textures typically don't need flipping

    alphaMap.wrapS = THREE.ClampToEdgeWrapping
    alphaMap.wrapT = THREE.ClampToEdgeWrapping
    alphaMap.flipY = false

    // Load FBX model
    const fbx = await new Promise((resolve, reject) => {
      this.loader.load(
        modelPath,
        resolve,
        undefined,
        reject
      )
    })

    // Create material
    const material = new ScrollingTransparentMaterial({
      colorMap,
      alphaMap,
      opacity,
      scrollSpeed,
    })

    // Apply material to all meshes in the FBX
    fbx.traverse((child) => {
      if (child.isMesh) {
        child.material = material
        // Ensure single-sided rendering
        child.material.side = THREE.FrontSide
      }
    })

    return fbx
  }

  /**
   * Simple FBX loader (without custom material)
   */
  async load(modelPath) {
    return new Promise((resolve, reject) => {
      this.loader.load(
        modelPath,
        resolve,
        undefined,
        reject
      )
    })
  }
}

export default FBXModelLoader

