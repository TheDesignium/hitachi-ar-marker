import '../styles/index.css'

import { initThreeScenePipelineModule } from './pipelines/threeScenePipelineModule'
import { initWorldPipelineModule } from './pipelines/worldPipelineModule'

const onxrloaded = () => {
  // Configure image targets using XrController (modern 8th Wall API)
  // Image targets are configured through XrController, not a separate ImageTargets module
  XR8.XrController.configure({
    imageTargets: ['hitachi_color'], // Array of image target names from your dashboard
  })

  console.log('✅ Image targets configured: hitachi_color')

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

window.onload = () => {
  window.XR8 ? onxrloaded() : window.addEventListener('xrloaded', onxrloaded)
}
