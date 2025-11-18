# FBX Scrolling Transparent Material Guide

## 概要

このシステムは、FBXモデルに透過シェーダーを適用し、色テクスチャのみをスクロールさせることで、エッジがグラデーションで消える「エアー」効果を作成できます。

## 機能

✅ **裏面を表示しない** - `side: FrontSide` で片面レンダリング  
✅ **色と透過で別マップ** - `map`（色）と `alphaMap`（透過）を分離  
✅ **マップ画像をスクロール** - UVではなくテクスチャの `offset` をスクロール  
✅ **グラデーションエッジ** - アルファマップでエッジを滑らかにフェード

## セットアップ

### 1. テクスチャファイルを準備

- **色用マップ** (`color-map.png`): スクロールさせる色テクスチャ
- **アルファ用マップ** (`alpha-map.png`): 透過マスク（白=不透明、黒=透明）

### 2. FBXモデルを準備

- モデルは片面（平面）で作成
- UVマッピングが正しく設定されていることを確認

### 3. ファイルを配置

```
public/
  models/
    air-effect.fbx
  textures/
    air-color.png  (色用マップ)
    air-alpha.png  (アルファ用マップ)
```

## 使用方法

### 基本的な使用例

```javascript
import FBXModelLoader from './classes/FBXLoader'

// ローダーを作成
const loader = new FBXModelLoader()

// FBXとテクスチャを読み込み
const model = await loader.loadWithScrollingMaterial(
  '/models/air-effect.fbx',
  {
    colorMapPath: '/textures/air-color.png',
    alphaMapPath: '/textures/air-alpha.png',
  },
  {
    opacity: 0.8,                    // 不透明度 (0-1)
    scrollSpeed: { x: 0.5, y: 0 },   // スクロール速度（秒あたり）
  }
)

// シーンに追加
scene.add(model)
```

### アニメーションループで更新

`worldPipelineModule.js` の `onRender` でマテリアルを更新:

```javascript
let lastTime = 0

const render = () => {
  const currentTime = performance.now() / 1000 // 秒単位
  const deltaTime = lastTime ? currentTime - lastTime : 0
  lastTime = currentTime

  // FBXモデルのマテリアルを更新
  if (fbxModel) {
    fbxModel.traverse((child) => {
      if (child.isMesh && child.material && child.material.update) {
        child.material.update(deltaTime)
      }
    })
  }
  
  // ... 他の更新処理
}
```

## パラメータ説明

### `loadWithScrollingMaterial(modelPath, textureOptions, materialOptions)`

#### `textureOptions`
- `colorMapPath` (string): 色テクスチャのパス
- `alphaMapPath` (string): アルファマスクのパス

#### `materialOptions`
- `opacity` (number): 不透明度 (0-1、デフォルト: 1.0)
- `scrollSpeed` (object): スクロール速度 `{ x: number, y: number }` (秒あたり)

### マテリアルメソッド

```javascript
// スクロール速度を変更
material.setScrollSpeed(1.0, 0) // 横方向に1.0/秒

// 不透明度を変更
material.setOpacity(0.5)

// 手動でオフセットを設定（通常は不要）
material.uniforms.uColorMapOffset.value.set(0.5, 0)
```

## 技術的な詳細

### シェーダーの動作

1. **頂点シェーダー**: UV座標をフラグメントシェーダーに渡す
2. **フラグメントシェーダー**:
   - 色マップを `uv + offset` でサンプリング（スクロール）
   - アルファマップを `uv` でサンプリング（静止）
   - 色マップのRGBとアルファマップのAを組み合わせ

### レンダリング設定

- `side: FrontSide` - 前面のみレンダリング（裏面非表示）
- `transparent: true` - 透過を有効化
- `depthWrite: false` - 透過オブジェクトの深度書き込みを無効化

## トラブルシューティング

### モデルが表示されない
- テクスチャのパスが正しいか確認
- FBXファイルが正しく読み込まれているか確認
- コンソールでエラーを確認

### スクロールが動かない
- `update(deltaTime)` が呼ばれているか確認
- `scrollSpeed` が0でないか確認

### 裏面が表示される
- モデルの法線が正しいか確認
- `side: FrontSide` が設定されているか確認

### エッジがパキッと切れる
- アルファマップのエッジにグラデーションがあるか確認
- アルファマップの解像度が十分か確認

## 参考

- [Three.js ShaderMaterial Documentation](https://threejs.org/docs/#api/en/materials/ShaderMaterial)
- [Three.js FBXLoader Documentation](https://threejs.org/docs/#examples/en/loaders/FBXLoader)

