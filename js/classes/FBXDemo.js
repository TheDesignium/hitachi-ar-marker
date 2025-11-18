import * as THREE from 'three'
import FBXModelLoader from './FBXLoader'
import ScrollingTransparentMaterial from './Materials/ScrollingTransparentMaterial'

/**
 * Demo scene to demonstrate all 4 artist questions:
 * 1. Single-sided rendering (no back faces) with transparent shader
 * 2. Separate color and alpha maps
 * 3. Two alpha maps (one as mask)
 * 4. Scrolling the map image instead of UV
 */
class FBXDemo {
  constructor() {
    this.models = []
    this.materials = []
    this.lastTime = 0
  }

  /**
   * Initialize the demo scene
   * Call this in worldPipelineModule.js init()
   */
  async init() {
    const { scene } = XR8.Threejs.xrScene()
    
    console.log('🎨 Initializing FBX Material Demo...')

    // Demo 1: Basic scrolling transparent material (single-sided, separate color/alpha)
    await this.createDemo1(scene)
    
    // Demo 2: With dual alpha maps (mask)
    await this.createDemo2(scene)
    
    // Demo 3: Different scroll speeds
    await this.createDemo3(scene)

    console.log('✅ FBX Material Demo initialized')
  }

  /**
   * Demo 1: Basic features
   * - Single-sided rendering (FrontSide)
   * - Separate color and alpha maps
   * - Scrolling color map (not UV)
   */
  async createDemo1(scene) {
    try {
      const loader = new FBXModelLoader()
      
      const model = await loader.loadWithScrollingMaterial(
        '/models/demo/air-effect.fbx',
        {
          colorMapPath: '/textures/demo/air-color.png',
          alphaMapPath: '/textures/demo/air-alpha.png',
        },
        {
          opacity: 0.9,
          scrollSpeed: { x: 0.3, y: 0 }, // Horizontal scroll
        }
      )

      // Position demo 1
      model.position.set(-1.5, 0.5, 0)
      model.scale.set(0.5, 0.5, 0.5)
      
      scene.add(model)
      this.models.push({ model, name: 'Demo 1: Basic' })
      
      // Store material reference for updates
      model.traverse((child) => {
        if (child.isMesh && child.material) {
          this.materials.push(child.material)
        }
      })
    } catch (error) {
      console.warn('⚠️ Demo 1: Could not load FBX model. Place your FBX at /public/models/demo/air-effect.fbx', error)
    }
  }

  /**
   * Demo 2: Dual alpha maps (mask feature)
   * - Uses two alpha maps: one for base alpha, one as mask
   */
  async createDemo2(scene) {
    try {
      const loader = new FBXModelLoader()
      
      // Load textures
      const textureLoader = new THREE.TextureLoader()
      
      const colorMap = await new Promise((resolve, reject) => {
        textureLoader.load('/textures/demo/air-color.png', resolve, undefined, reject)
      })
      
      const alphaMap = await new Promise((resolve, reject) => {
        textureLoader.load('/textures/demo/air-alpha.png', resolve, undefined, reject)
      })
      
      const alphaMask = await new Promise((resolve, reject) => {
        textureLoader.load('/textures/demo/air-mask.png', resolve, undefined, reject)
      })

      // Configure textures
      colorMap.wrapS = THREE.RepeatWrapping
      colorMap.wrapT = THREE.RepeatWrapping
      alphaMap.wrapS = THREE.ClampToEdgeWrapping
      alphaMap.wrapT = THREE.ClampToEdgeWrapping
      alphaMask.wrapS = THREE.ClampToEdgeWrapping
      alphaMask.wrapT = THREE.ClampToEdgeWrapping

      // Load FBX
      const fbx = await loader.load('/models/demo/air-effect.fbx')

      // Create material with dual alpha maps
      const material = new ScrollingTransparentMaterial({
        colorMap,
        alphaMap,
        alphaMask, // Second alpha map as mask
        opacity: 0.9,
        scrollSpeed: { x: 0.5, y: 0 },
        useMask: true, // Enable mask feature
      })

      // Apply material
      fbx.traverse((child) => {
        if (child.isMesh) {
          child.material = material
        }
      })

      // Position demo 2
      fbx.position.set(0, 0.5, 0)
      fbx.scale.set(0.5, 0.5, 0.5)
      
      scene.add(fbx)
      this.models.push({ model: fbx, name: 'Demo 2: Dual Alpha Maps' })
      this.materials.push(material)
    } catch (error) {
      console.warn('⚠️ Demo 2: Could not load FBX model or textures. Check file paths.', error)
    }
  }

  /**
   * Demo 3: Different scroll directions
   */
  async createDemo3(scene) {
    try {
      const loader = new FBXModelLoader()
      
      const model = await loader.loadWithScrollingMaterial(
        '/models/demo/air-effect.fbx',
        {
          colorMapPath: '/textures/demo/air-color.png',
          alphaMapPath: '/textures/demo/air-alpha.png',
        },
        {
          opacity: 0.9,
          scrollSpeed: { x: 0, y: 0.3 }, // Vertical scroll
        }
      )

      // Position demo 3
      model.position.set(1.5, 0.5, 0)
      model.scale.set(0.5, 0.5, 0.5)
      
      scene.add(model)
      this.models.push({ model, name: 'Demo 3: Vertical Scroll' })
      
      model.traverse((child) => {
        if (child.isMesh && child.material) {
          this.materials.push(child.material)
        }
      })
    } catch (error) {
      console.warn('⚠️ Demo 3: Could not load FBX model. Place your FBX at /public/models/demo/air-effect.fbx', error)
    }
  }

  /**
   * Update all materials (call in render loop)
   */
  update() {
    const currentTime = performance.now() / 1000 // seconds
    const deltaTime = this.lastTime ? currentTime - this.lastTime : 0
    this.lastTime = currentTime

    // Update all materials
    this.materials.forEach((material) => {
      if (material && material.update) {
        material.update(deltaTime)
      }
    })
  }

  /**
   * Toggle visibility of all demo models
   */
  setVisible(visible) {
    this.models.forEach(({ model }) => {
      model.visible = visible
    })
  }

  /**
   * Clean up
   */
  dispose() {
    this.models.forEach(({ model }) => {
      model.traverse((child) => {
        if (child.isMesh) {
          if (child.geometry) child.geometry.dispose()
          if (child.material) {
            if (child.material.map) child.material.map.dispose()
            if (child.material.alphaMap) child.material.alphaMap.dispose()
            if (child.material.uniforms) {
              if (child.material.uniforms.uColorMap?.value) child.material.uniforms.uColorMap.value.dispose()
              if (child.material.uniforms.uAlphaMap?.value) child.material.uniforms.uAlphaMap.value.dispose()
              if (child.material.uniforms.uAlphaMask?.value) child.material.uniforms.uAlphaMask.value.dispose()
            }
            child.material.dispose()
          }
        }
      })
    })
  }
}

export default FBXDemo

