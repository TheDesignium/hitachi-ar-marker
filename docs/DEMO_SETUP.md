# FBX Material Demo Setup Guide

## Overview

This demo demonstrates all 4 artist questions:
1. ✅ **Single-sided rendering** - No back faces with transparent shader
2. ✅ **Separate color and alpha maps** - Different textures for color and transparency
3. ✅ **Dual alpha maps** - Two alpha maps, one as mask
4. ✅ **Scrolling map image** - Scrolls texture offset, not UV

## Quick Start

### Step 1: Place Your Files

Create the following folder structure in `public/`:

```
public/
├── models/
│   └── demo/
│       └── air-effect.fbx
└── textures/
    └── demo/
        ├── air-color.png    (Color texture - will scroll)
        ├── air-alpha.png    (Alpha mask - static)
        └── air-mask.png     (Optional: Second alpha mask)
```

### Step 2: Enable the Demo

Edit `js/index.js` and add the demo pipeline module:

```javascript
import { initFBXDemoPipelineModule } from './pipelines/fbxDemoPipelineModule'

const onxrloaded = () => {
  // ... existing code ...

  const pipelineModules = [
    XR8.GlTextureRenderer.pipelineModule(),
    initThreeScenePipelineModule(),
    initWorldPipelineModule(),
    
    // Add this line to enable the demo:
    initFBXDemoPipelineModule(),  // ← Add this
    
    XR8.XrController.pipelineModule(),
    // ... rest of modules
  ]

  // ... rest of code ...
}
```

### Step 3: Run the App

```bash
yarn dev
```

The demo will automatically load when the camera starts. You'll see 3 demo objects showing different features.

## Demo Objects

The demo creates 3 objects positioned side by side:

1. **Demo 1** (Left): Basic scrolling transparent material
   - Single-sided rendering
   - Separate color/alpha maps
   - Horizontal scroll

2. **Demo 2** (Center): Dual alpha maps
   - Uses two alpha maps (one as mask)
   - Shows masking feature

3. **Demo 3** (Right): Vertical scroll
   - Same as Demo 1 but scrolls vertically

## Disabling the Demo

To disable the demo, simply comment out or remove the import and pipeline module:

```javascript
// import { initFBXDemoPipelineModule } from './pipelines/fbxDemoPipelineModule'

const pipelineModules = [
  // ... other modules
  // initFBXDemoPipelineModule(),  // ← Comment this out
]
```

## File Requirements

### FBX Model
- Format: FBX (ASCII or Binary)
- Should be a single-sided plane or mesh
- UV mapping should be properly set up

### Color Texture (`air-color.png`)
- Size: 1024x1024 or 2048x2048 (power of 2 recommended)
- Format: PNG, JPG, or WebP
- Can be seamless/tileable for smooth scrolling

### Alpha Texture (`air-alpha.png`)
- Size: Should match color texture
- Format: PNG with alpha channel or grayscale PNG
- White = Opaque, Black = Transparent, Gray = Semi-transparent

### Mask Texture (`air-mask.png`) - Optional
- Same requirements as alpha texture
- Used as additional masking layer

## Testing Without FBX

If you don't have an FBX file yet, you can modify `FBXDemo.js` to use a simple plane:

```javascript
// In createDemo1(), replace FBX loading with:
const geometry = new THREE.PlaneGeometry(1, 1)
const textureLoader = new THREE.TextureLoader()

const colorMap = await new Promise((resolve) => {
  textureLoader.load('/textures/demo/air-color.png', resolve)
})

const alphaMap = await new Promise((resolve) => {
  textureLoader.load('/textures/demo/air-alpha.png', resolve)
})

const material = new ScrollingTransparentMaterial({
  colorMap,
  alphaMap,
  opacity: 0.9,
  scrollSpeed: { x: 0.3, y: 0 },
})

const plane = new THREE.Mesh(geometry, material)
plane.position.set(-1.5, 0.5, 0)
scene.add(plane)
```

## Troubleshooting

### Models don't appear
- Check browser console for errors
- Verify file paths are correct (case-sensitive)
- Ensure textures are in `public/textures/demo/`
- Ensure FBX is in `public/models/demo/`

### Textures don't scroll
- Check that `demo.update()` is being called in the render loop
- Verify `scrollSpeed` is not `{ x: 0, y: 0 }`

### Back faces showing
- Verify material has `side: FrontSide`
- Check FBX model normals are correct

### Transparency issues
- Ensure alpha texture has proper alpha channel
- Check that `transparent: true` is set
- Verify `depthWrite: false` for proper blending

## Integration with Image Tracking

To use the FBX demo with image tracking, you can modify `worldPipelineModule.js`:

```javascript
import FBXDemo from '../classes/FBXDemo'

const demo = new FBXDemo()

const showTarget = ({ detail }) => {
  // ... existing code ...
  
  // Load FBX when target is detected
  if (!demo.isInitialized) {
    demo.init()
  }
  
  // Position demo relative to image target
  demo.models.forEach(({ model }) => {
    model.position.copy(detail.position)
    model.quaternion.copy(detail.rotation)
  })
}
```

## Next Steps

1. Place your FBX and textures in the correct folders
2. Enable the demo in `index.js`
3. Test and adjust scroll speeds
4. Customize materials and positions
5. Integrate with your image tracking if needed

