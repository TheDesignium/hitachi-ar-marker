# Quick Start: FBX Scrolling Material Demo

## 📁 File Placement

Place your files in these exact locations:

```
hitachi-ar-marker/
└── public/                          ← All assets go here
    ├── models/
    │   └── demo/
    │       └── air-effect.fbx      ← Your FBX model here
    └── textures/
        └── demo/
            ├── air-color.png       ← Color texture (scrolls)
            ├── air-alpha.png       ← Alpha mask (static)
            └── air-mask.png        ← Optional: Second mask
```

## 🚀 Enable Demo (3 Steps)

### Step 1: Create Folders
```bash
mkdir -p public/models/demo
mkdir -p public/textures/demo
```

### Step 2: Add Files
- Copy your `air-effect.fbx` to `public/models/demo/`
- Copy your textures to `public/textures/demo/`

### Step 3: Enable in Code

Edit `js/index.js`:

```javascript
// Add this import at the top
import { initFBXDemoPipelineModule } from './pipelines/fbxDemoPipelineModule'

const onxrloaded = () => {
  // ... existing code ...

  const pipelineModules = [
    XR8.GlTextureRenderer.pipelineModule(),
    initThreeScenePipelineModule(),
    initWorldPipelineModule(),
    
    initFBXDemoPipelineModule(),  // ← Add this line
    
    XR8.XrController.pipelineModule(),
    // ... rest stays the same
  ]
  
  // ... rest of code ...
}
```

## ✅ What You'll See

The demo creates 3 objects demonstrating:

1. **Left**: Basic scrolling (horizontal)
2. **Center**: Dual alpha maps (mask feature)
3. **Right**: Vertical scrolling

## 🎨 Texture Requirements

### Color Map (`air-color.png`)
- **Purpose**: Scrolls across the model
- **Format**: PNG, JPG, or WebP
- **Size**: 1024x1024 or 2048x2048
- **Tip**: Make it seamless/tileable for smooth scrolling

### Alpha Map (`air-alpha.png`)
- **Purpose**: Controls transparency (doesn't scroll)
- **Format**: PNG with alpha channel
- **Size**: Match color map size
- **Colors**: 
  - White = Opaque
  - Black = Transparent  
  - Gray = Semi-transparent (for gradient edges)

### Mask Map (`air-mask.png`) - Optional
- Same as alpha map
- Used as additional masking layer

## 🔧 Testing Without FBX

If you don't have an FBX yet, the demo will show warnings but won't crash. You can test with a simple plane by modifying `FBXDemo.js` (see `DEMO_SETUP.md` for details).

## 📚 More Info

- **File Placement Details**: See `docs/FILE_PLACEMENT.md`
- **Full Demo Guide**: See `docs/DEMO_SETUP.md`
- **Material Documentation**: See `docs/FBX_SCROLLING_MATERIAL_JA.md`

## 🐛 Troubleshooting

**Models don't appear?**
- Check browser console for file path errors
- Verify files are in `public/` folder (not `src/`)
- File names are case-sensitive

**Textures don't scroll?**
- Demo updates automatically in render loop
- Check console for initialization messages

**Want to disable demo?**
- Comment out `initFBXDemoPipelineModule()` in `index.js`

