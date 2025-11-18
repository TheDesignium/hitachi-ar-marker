import * as THREE from 'three'

class _Box {
  setInstance() {
    // Create a frame group that will contain all frame elements
    this.frameGroup = new THREE.Group()
    
    // Frame dimensions - using unit size (1x1) as base, will be scaled dynamically
    const frameWidth = 0.707   // Base width (will be scaled to match image)
    const frameHeight = 1.0  // Base height (will be scaled to match image)
    const frameThickness = 0.05 // 10cm frame thickness
    const frameDepth = 0.05    // 5cm depth for the frame
    
    // Create frame material
    const frameMaterial = new THREE.MeshNormalMaterial()
    
    // Create frame as a border (4 sides + corners)
    // Top edge
    const topEdge = new THREE.Mesh(
      new THREE.BoxGeometry(frameWidth, frameThickness, frameDepth),
      frameMaterial
    )
    topEdge.position.set(0, frameHeight / 2, 0)
    
    // Bottom edge
    const bottomEdge = new THREE.Mesh(
      new THREE.BoxGeometry(frameWidth, frameThickness, frameDepth),
      frameMaterial
    )
    bottomEdge.position.set(0, -frameHeight / 2, 0)
    
    // Left edge
    const leftEdge = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, frameHeight, frameDepth),
      frameMaterial
    )
    leftEdge.position.set(-frameWidth / 2, 0, 0)
    
    // Right edge
    const rightEdge = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, frameHeight, frameDepth),
      frameMaterial
    )
    rightEdge.position.set(frameWidth / 2, 0, 0)
    
    // Add all edges to the frame group
    this.frameGroup.add(topEdge)
    this.frameGroup.add(bottomEdge)
    this.frameGroup.add(leftEdge)
    this.frameGroup.add(rightEdge)
    
    // Create spheres above the frame
    const sphereMaterial = new THREE.MeshNormalMaterial()
    const sphereRadius = 0.1 // 10cm radius
    
    // First sphere - 1 meter above the frame
    const sphere1 = new THREE.Mesh(
      new THREE.SphereGeometry(sphereRadius, 32, 32),
      sphereMaterial
    )
    sphere1.position.set(0, 0, 1) // 1 meter up in local Z direction (before rotation)
    this.frameGroup.add(sphere1)
    
    // Second sphere - 1 meter above the first sphere (2 meters above frame)
    const sphere2 = new THREE.Mesh(
      new THREE.SphereGeometry(sphereRadius, 32, 32),
      sphereMaterial
    )
    sphere2.position.set(0, 0, 2) // 2 meters up in local Z direction (before rotation)
    this.frameGroup.add(sphere2)
    
    // Rotate the frame group so it lies flat (like the image on the floor)
    this.frameGroup.rotateX(-Math.PI / 2)
    
    // Set the instance to the frame group
    this.instance = this.frameGroup
    
    // Store base dimensions for scaling calculations
    this.baseWidth = frameWidth
    this.baseHeight = frameHeight
  }

  // Update frame size based on detected image target dimensions
  updateSize(detectedWidth, detectedHeight, scale) {
    // The detectedWidth and detectedHeight are already the target sizes we want
    // Calculate scale factors to transform our base frame to match
    const widthScale = detectedWidth / this.baseWidth
    const heightScale = detectedHeight / this.baseHeight
    
    // Apply uniform scaling to maintain aspect ratio
    // Use the scale value directly (it's already been multiplied if needed)
    this.instance.scale.set(scale, scale, scale)
  }

  init() {
    this.setInstance()
  }
}

const Box = new _Box()
export default Box
