import Box from '../classes/Box'
// import ParticlesSystem from '../classes/ParticlesSystem'

export const initWorldPipelineModule = () => {
  const init = ({ scene, camera }) => {
    Box.init()
    // ParticlesSystem.init()

    // Add the box to the scene (initially hidden)
    const { scene: xrScene } = XR8.Threejs.xrScene()
    xrScene.add(Box.instance)
    
    // Hide box until image target is detected
    Box.instance.visible = false

    console.log('✨', 'World ready')
  }

  // Show frame when image target is detected or updated
  const showTarget = ({ detail }) => {
    // Check if this is our target (must match the name in dashboard)
    if (detail.name === 'hitachi_color') {
      // Position the frame at the same floor level as the image target
      Box.instance.position.copy(detail.position)
      
      // Match the rotation of the image target
      Box.instance.quaternion.copy(detail.rotation)
      
      // Get detected image dimensions from detail
      // 8th Wall provides scale which represents the size
      const detectedScale = detail.scale || 1.0
      
      // Scale multiplier - adjust this if the frame doesn't match the image target size
      const scaleMultiplier = 1.0 // Adjust this value to match your image target size
      const adjustedScale = detectedScale * scaleMultiplier
      
      // Update frame size to match detected image target
      // Use the adjusted scale for both width and height to maintain aspect ratio
      Box.updateSize(adjustedScale, adjustedScale, adjustedScale)
      
      // Make frame visible
      Box.instance.visible = true
      
      console.log('🎯', 'Image target detected!', detail.name)
      console.log('📐', 'Raw scale from 8th Wall:', detectedScale)
      console.log('📐', 'Adjusted scale (after multiplier):', adjustedScale)
    }
  }

  // Hide frame when image target is lost
  const hideTarget = ({ detail }) => {
    if (detail.name === 'hitachi_color') {
      Box.instance.visible = false
      console.log('❌', 'Image target lost')
    }
  }

  const onStart = () => {
    const { scene, camera } = XR8.Threejs.xrScene()
    init({ scene, camera })
  }

  const render = () => {
    // ParticlesSystem?.update()
  }

  return {
    name: 'world-content',

    onStart,

    // Use event listeners for image target detection (modern 8th Wall API)
    listeners: [
      { event: 'reality.imagefound', process: showTarget },
      { event: 'reality.imageupdated', process: showTarget },
      { event: 'reality.imagelost', process: hideTarget },
    ],

    onRender: () => render(),
  }
}
