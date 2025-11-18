import '../styles/index.css'

import { initThreeScenePipelineModule } from './pipelines/threeScenePipelineModule'
import { initWorldPipelineModule } from './pipelines/worldPipelineModule'

const onxrloaded = () => {
  // Configure image targets using XrController (modern 8th Wall API)
  // Image targets are configured through XrController, not a separate ImageTargets module
  XR8.XrController.configure({
    imageTargets: ['hitachi_real', 'hitachi_black', 'hitachi_color', 'cat-test'], // Array of image target names from your dashboard
  })

  console.log('✅ Image targets configured: hitachi_real, hitachi_black, hitachi_color, cat-test')

  // Build pipeline modules array
  const pipelineModules = [
    XR8.GlTextureRenderer.pipelineModule(), // Draws the camera feed.

    initThreeScenePipelineModule(), // Create custom Three.js scene and camera.
    initWorldPipelineModule(), // Create World object(s) - handles image target detection

    XR8.XrController.pipelineModule(), // Enables SLAM tracking and image target detection.

    XRExtras.AlmostThere.pipelineModule(), // Detects unsupported browsers and gives hints.
    XRExtras.RuntimeError.pipelineModule(), // Shows an error image on runtime error.
    XRExtras.Loading.pipelineModule(), // Manages the loading screen on startup.
    XRExtras.FullWindowCanvas.pipelineModule(), // Modifies the canvas to fill the window.
  ]

  // Add all pipeline modules
  XR8.addCameraPipelineModules(pipelineModules)

  // Open the camera and start running the camera run loop.
  XR8.run({ canvas: document.getElementById('experience') })

  console.log('✅', 'XR8 running - camera feed started')
  console.log('✅ Image tracking enabled - point camera at your image target')
}

// Orientation lock handler
const checkOrientation = () => {
  const orientationWarning = document.getElementById('orientation-warning')
  const canvas = document.getElementById('experience')
  
  const isPortrait = window.innerHeight > window.innerWidth
  
  if (isPortrait) {
    // Show warning, hide canvas
    if (orientationWarning) {
      orientationWarning.classList.remove('hidden')
    }
    if (canvas) {
      canvas.style.display = 'none'
    }
  } else {
    // Hide warning, show canvas
    if (orientationWarning) {
      orientationWarning.classList.add('hidden')
    }
    if (canvas) {
      canvas.style.display = 'block'
    }
  }
}

// Check orientation on load and when it changes
window.addEventListener('load', checkOrientation)
window.addEventListener('resize', checkOrientation)
window.addEventListener('orientationchange', () => {
  // Wait a bit for orientation to settle
  setTimeout(checkOrientation, 100)
})

// Try to lock orientation (if supported)
if (screen.orientation && screen.orientation.lock) {
  screen.orientation.lock('landscape').catch((err) => {
    console.log('Orientation lock not supported or failed:', err)
  })
}

window.onload = () => {
  checkOrientation()
  window.XR8 ? onxrloaded() : window.addEventListener('xrloaded', onxrloaded)
}
