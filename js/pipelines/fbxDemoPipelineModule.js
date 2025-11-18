import FBXDemo from '../classes/FBXDemo'
import * as THREE from 'three'

/**
 * Pipeline module for FBX Material Demo
 * 
 * To enable: Import and add to pipelineModules in index.js
 * To disable: Comment out or remove from pipelineModules
 */
export const initFBXDemoPipelineModule = () => {
  const demo = new FBXDemo()
  let isInitialized = false

  const init = async ({ scene, camera }) => {
    if (isInitialized) return
    
    try {
      await demo.init()
      isInitialized = true
      console.log('✅ FBX Demo initialized')
    } catch (error) {
      console.error('❌ FBX Demo initialization failed:', error)
    }
  }

  const onStart = async () => {
    const { scene, camera } = XR8.Threejs.xrScene()
    await init({ scene, camera })
  }

  const render = () => {
    if (isInitialized) {
      demo.update()
    }
  }

  return {
    name: 'fbx-demo',

    onStart,

    onRender: () => render(),
  }
}

