# File Placement Guide

## Directory Structure

Place your FBX models and textures in the `public/` folder. Vite will serve these files directly.

```
hitachi-ar-marker/
├── public/
│   ├── models/
│   │   └── demo/
│   │       └── air-effect.fbx          ← Place your FBX file here
│   └── textures/
│       └── demo/
│           ├── air-color.png           ← Color map (scrolls)
│           ├── air-alpha.png           ← Alpha map (static mask)
│           └── air-mask.png            ← Optional: Second alpha map for masking
├── js/
└── ...
```

## File Paths in Code

When referencing files in your code, use paths relative to the `public/` folder:

```javascript
// ✅ Correct - paths start with /
const modelPath = '/models/demo/air-effect.fbx'
const colorMapPath = '/textures/demo/air-color.png'

// ❌ Wrong - don't include 'public' in the path
const wrongPath = '/public/models/demo/air-effect.fbx' // This won't work!
```

## Texture File Requirements

### 1. Color Map (`air-color.png`)

- **Purpose**: The texture that will scroll
- **Format**: PNG, JPG, or WebP
- **Size**: Recommended 1024x1024 or 2048x2048 (power of 2)
- **Content**: Your color texture (can be seamless/tileable for smooth scrolling)

### 2. Alpha Map (`air-alpha.png`)

- **Purpose**: Static transparency mask (does NOT scroll)
- **Format**: PNG (with alpha channel) or grayscale PNG
- **Size**: Should match color map size
- **Content**:
  - White = Opaque
  - Black = Transparent
  - Gray = Semi-transparent (for gradient edges)

### 3. Alpha Mask (`air-mask.png`) - Optional

- **Purpose**: Second alpha map used as additional mask
- **Format**: PNG (with alpha channel) or grayscale PNG
- **Size**: Should match color map size
- **Content**: Additional masking pattern

## Example File Structure

```
public/
├── models/
│   └── demo/
│       ├── air-effect.fbx
│       └── your-other-model.fbx
├── textures/
│   └── demo/
│       ├── air-color.png      (1024x1024, RGB)
│       ├── air-alpha.png      (1024x1024, Grayscale/Alpha)
│       └── air-mask.png       (1024x1024, Grayscale/Alpha, optional)
└── vite.svg
```

## Quick Setup Checklist

- [ ] Create `public/models/demo/` folder
- [ ] Place your FBX file: `public/models/demo/air-effect.fbx`
- [ ] Create `public/textures/demo/` folder
- [ ] Place color texture: `public/textures/demo/air-color.png`
- [ ] Place alpha texture: `public/textures/demo/air-alpha.png`
- [ ] (Optional) Place mask texture: `public/textures/demo/air-mask.png`
- [ ] Update file paths in your code if needed

## Testing Without FBX

If you don't have an FBX file yet, you can test with a simple plane:

```javascript
// Create a test plane instead of loading FBX
const geometry = new THREE.PlaneGeometry(1, 1)
const material = new ScrollingTransparentMaterial({
  colorMap: textureLoader.load('/textures/demo/air-color.png'),
  alphaMap: textureLoader.load('/textures/demo/air-alpha.png'),
  opacity: 0.9,
  scrollSpeed: { x: 0.5, y: 0 },
})
const plane = new THREE.Mesh(geometry, material)
scene.add(plane)
```

## Notes

- Files in `public/` are served as static assets
- Vite will copy these files to the build output
- Use relative paths starting with `/` (not `./` or `../`)
- File names are case-sensitive on some systems
- Large FBX files may take time to load - consider showing a loading indicator
