import FBXModelLoader from './FBXLoader'
import * as THREE from 'three'

/**
 * Example usage of FBX loader with scrolling transparent material
 * 
 * Usage in your worldPipelineModule.js:
 * 
 * import FBXExample from '../classes/FBXExample'
 * 
 * // In init():
 * const fbxModel = await FBXExample.loadAirEffect({
 *   modelPath: '/models/air-effect.fbx',
 *   colorMapPath: '/textures/air-color.png',
 *   alphaMapPath: '/textures/air-alpha.png',
 *   scrollSpeed: { x: 0.5, y: 0 }, // Scroll horizontally at 0.5 units per second
 *   opacity: 0.8
 * })
 * 
 * // Add to scene
 * scene.add(fbxModel)
 * 
 * // In update loop (onUpdate):
 * fbxModel.traverse((child) => {
 *   if (child.isMesh && child.material.update) {
 *     child.material.update(deltaTime)
 *   }
 * })
 */
class FBXExample {
  static async loadAirEffect(options = {}) {
    const {
      modelPath = '/models/air-effect.fbx',
      colorMapPath = '/textures/air-color.png',
      alphaMapPath = '/textures/air-alpha.png',
      scrollSpeed = { x: 0.5, y: 0 }, // Horizontal scroll
      opacity = 0.8,
    } = options

    const loader = new FBXModelLoader()
    
    const model = await loader.loadWithScrollingMaterial(
      modelPath,
      {
        colorMapPath,
        alphaMapPath,
      },
      {
        opacity,
        scrollSpeed,
      }
    )

    return model
  }
}

export default FBXExample

