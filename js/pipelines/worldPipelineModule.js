import Box from '../classes/Box'
import UIOverlay from '../classes/UIOverlay'
import * as THREE from 'three'
// import ParticlesSystem from '../classes/ParticlesSystem'

export const initWorldPipelineModule = () => {
  // Track the latest detected target
  let latestDetectedTarget = null
  const validTargets = ['hitachi_real', 'hitachi_black', 'hitachi_color', 'cat-test']
  
  // Track position history for stability calculation
  const positionHistory = []
  const maxHistorySize = 10

  // Tweening targets and settings
  const targetPosition = new THREE.Vector3()
  const targetRotation = new THREE.Quaternion()
  const targetScale = new THREE.Vector3(1, 1, 1)
  const tweenSpeed = 0.15 // Lerp factor (0-1), higher = faster transition
  let isFirstDetection = true // Track if this is the first detection

  const init = ({ scene, camera }) => {
    Box.init()
    // ParticlesSystem.init()

    // Add the box to the scene (initially hidden)
    const { scene: xrScene } = XR8.Threejs.xrScene()
    xrScene.add(Box.instance)
    
    // Hide box until image target is detected
    Box.instance.visible = false

    // Initialize overlay with waiting status
    UIOverlay.updateStatus('Waiting')

    console.log('✨', 'World ready')
  }

  // Calculate distance from camera to target (estimated)
  const calculateDistance = (targetPosition) => {
    try {
      const { camera } = XR8.Threejs.xrScene()
      if (!camera || !targetPosition) return null
      
      // Calculate 3D distance between camera and target
      const dx = targetPosition.x - camera.position.x
      const dy = targetPosition.y - camera.position.y
      const dz = targetPosition.z - camera.position.z
      
      const rawDistance = Math.sqrt(dx * dx + dy * dy + dz * dz)
      
      // Divide by 2 to correct for measurement being roughly 2x too long
      const estimatedDistance = rawDistance / 2
      
      return estimatedDistance
    } catch (error) {
      console.error('Error calculating distance:', error)
      return null
    }
  }

  // Calculate detection stability based on position consistency
  const calculateStability = (currentPosition) => {
    if (!currentPosition) return 0
    
    // Add current position to history
    positionHistory.push({
      x: currentPosition.x,
      y: currentPosition.y,
      z: currentPosition.z,
      time: Date.now()
    })
    
    // Keep only recent history
    if (positionHistory.length > maxHistorySize) {
      positionHistory.shift()
    }
    
    if (positionHistory.length < 3) {
      return 0.5 // Not enough data yet
    }
    
    // Calculate variance in position
    const positions = positionHistory
    const avgX = positions.reduce((sum, p) => sum + p.x, 0) / positions.length
    const avgY = positions.reduce((sum, p) => sum + p.y, 0) / positions.length
    const avgZ = positions.reduce((sum, p) => sum + p.z, 0) / positions.length
    
    // Calculate average distance from mean position
    let totalVariance = 0
    positions.forEach(p => {
      const dx = p.x - avgX
      const dy = p.y - avgY
      const dz = p.z - avgZ
      totalVariance += Math.sqrt(dx * dx + dy * dy + dz * dz)
    })
    
    const avgVariance = totalVariance / positions.length
    
    // Convert variance to stability score (0-1)
    // Lower variance = higher stability
    // Assuming variance of 0.1m or less is very stable (score 1.0)
    const maxVariance = 0.1
    const stability = Math.max(0, Math.min(1, 1 - (avgVariance / maxVariance)))
    
    return stability
  }

  // Show frame when image target is detected or updated
  const showTarget = ({ detail }) => {
      // Check if this is one of our valid targets
      if (validTargets.includes(detail.name)) {
        // Check if this is a new target (before updating latestDetectedTarget)
        const isNewTarget = latestDetectedTarget !== detail.name
        
        // Update the latest detected target
        latestDetectedTarget = detail.name
        
        // Set target values for smooth tweening (don't update directly)
        targetPosition.copy(detail.position)
        
        // Use image target rotation directly
        // The frame group in Box.js already has a local -90° X rotation to make it lie flat
        // So we just use the image target's rotation as the world rotation
        targetRotation.copy(detail.rotation)
        
        // Get detected image dimensions from detail
        // 8th Wall provides scale which represents the size
        const detectedScale = detail.scale || 1.0
        
        // Scale multiplier - adjust this if the frame doesn't match the image target size
        const scaleMultiplier = 1.0 // Adjust this value to match your image target size
        const adjustedScale = detectedScale * scaleMultiplier
        
        // Set target scale for smooth tweening
        targetScale.set(adjustedScale, adjustedScale, adjustedScale)
        
        // On first detection, snap to target immediately to avoid initial jump
        if (isFirstDetection) {
          Box.instance.position.copy(targetPosition)
          Box.instance.quaternion.copy(targetRotation)
          Box.instance.scale.copy(targetScale)
          isFirstDetection = false
        }
        
        // Make frame visible (only for the latest detected target)
        Box.instance.visible = true
        
        // Calculate distance from camera (use target position for UI)
        const distance = calculateDistance(targetPosition)
        
        // Calculate stability (use target position for UI)
        const stability = calculateStability(targetPosition)
        
        // Update UI overlay with tracking status
        UIOverlay.update(detail.name, distance, stability, 'Tracking')
        
        console.log('🎯', 'Image target detected!', detail.name, '(Latest)')
        console.log('📐', 'Raw scale from 8th Wall:', detectedScale)
        console.log('📐', 'Adjusted scale (after multiplier):', adjustedScale)
        if (distance !== null) {
          console.log('📏', 'Distance:', distance.toFixed(2), 'm')
        }
        console.log('📊', 'Stability:', Math.round(stability * 100) + '%')
      }
    }

  // Keep frame visible at last position when image target is lost
  const hideTarget = ({ detail }) => {
    if (validTargets.includes(detail.name)) {
      // Only process if this was the latest detected target
      if (latestDetectedTarget === detail.name) {
        // Keep frame visible at last known position - don't hide it
        // Frame position and rotation remain unchanged from last update
        
        // Clear position history for stability calculation
        positionHistory.length = 0
        
        // Update UI overlay to show lost status (but keep it visible)
        UIOverlay.updateLost(detail.name)
        
        // Reset latest detected target so new detections can update
        latestDetectedTarget = null
        
        // Reset first detection flag so next detection snaps immediately
        isFirstDetection = true
        
        console.log('❌', 'Image target lost:', detail.name, '- Frame remains at last position')
      } else {
        console.log('ℹ️', 'Image target lost:', detail.name, '(Not latest, frame remains visible)')
      }
    }
  }

  const onStart = () => {
    const { scene, camera } = XR8.Threejs.xrScene()
    init({ scene, camera })
  }

  const render = () => {
    // ParticlesSystem?.update()
    
    // Smoothly tween position, rotation, and scale
    if (Box.instance.visible) {
      // Lerp position
      Box.instance.position.lerp(targetPosition, tweenSpeed)
      
      // Slerp rotation (spherical linear interpolation for quaternions)
      Box.instance.quaternion.slerp(targetRotation, tweenSpeed)
      
      // Lerp scale
      Box.instance.scale.lerp(targetScale, tweenSpeed)
    }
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
