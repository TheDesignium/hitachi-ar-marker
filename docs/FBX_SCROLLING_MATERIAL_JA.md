# FBX スクロール透過マテリアル - 日本語ガイド

## アーティストの質問への回答

### ✅ 質問 1: 透過シェーダーで裏面を表示させないモードはあるか？

**回答**: はい、可能です。`side: THREE.FrontSide` を設定することで、前面のみレンダリングされます。

### ✅ 質問 2: 色テクスチャと透過テクスチャで別のマップ画像を参照することは可能か？

**回答**: はい、可能です。`map`（色用）と `alphaMap`（透過用）を別々のテクスチャとして設定できます。

### ✅ 質問 3: 2 つのアルファ透過マップを用意して、片方をマスクとして使うことは可能か？

**回答**: はい、可能です。カスタムシェーダーで複数のテクスチャを使用できます。現在の実装では、色マップとアルファマップを分離しています。

### ✅ 質問 4: UV をスクロールするのではなく、マップ画像の方をスクロールすることは可能か？

**回答**: はい、可能です。`texture.offset` を使用してテクスチャのオフセットを変更することで、UV ではなくテクスチャ自体をスクロールできます。

## 実装内容

以下のファイルを作成しました：

1. **`js/classes/Materials/ScrollingTransparentMaterial/`**

   - `vertex.glsl` - 頂点シェーダー
   - `fragment.glsl` - フラグメントシェーダー（色マップをスクロール、アルファマップは静止）
   - `index.js` - マテリアルクラス

2. **`js/classes/FBXLoader.js`**

   - FBX モデルを読み込み、スクロール透過マテリアルを適用するユーティリティ

3. **`js/classes/FBXExample.js`**
   - 使用例

## 使用方法

### 1. テクスチャを準備

- **色用マップ**: スクロールさせる色テクスチャ（例: `air-color.png`）
- **アルファ用マップ**: 透過マスク（白=不透明、黒=透明、グラデーション=フェード）

### 2. FBX モデルを読み込む

```javascript
import FBXModelLoader from './classes/FBXLoader'

const loader = new FBXModelLoader()

const model = await loader.loadWithScrollingMaterial(
  '/models/air-effect.fbx',
  {
    colorMapPath: '/textures/air-color.png', // 色用マップ
    alphaMapPath: '/textures/air-alpha.png', // アルファ用マップ
  },
  {
    opacity: 0.8, // 不透明度
    scrollSpeed: { x: 0.5, y: 0 }, // スクロール速度（横方向）
  }
)

scene.add(model)
```

### 3. アニメーションループで更新

`worldPipelineModule.js` の `render` 関数に以下を追加：

```javascript
let lastTime = 0

const render = () => {
  const currentTime = performance.now() / 1000
  const deltaTime = lastTime ? currentTime - lastTime : 0
  lastTime = currentTime

  // FBXモデルのマテリアルを更新（スクロール）
  if (fbxModel) {
    fbxModel.traverse((child) => {
      if (child.isMesh && child.material && child.material.update) {
        child.material.update(deltaTime)
      }
    })
  }

  // ... 既存のコード
}
```

## 動作の仕組み

1. **色マップ**: `uv + offset` でサンプリング → スクロール効果
2. **アルファマップ**: `uv` でサンプリング → 静止したマスク
3. **結果**: 色のみがスクロールし、アルファマップのグラデーションでエッジが滑らかにフェード

これにより、エッジがパキッと切れず、グラデーションで消える「エアー」効果が実現できます。

## 注意事項

- FBX ローダーは `three/examples/jsm/loaders/FBXLoader.js` を使用します（Three.js に含まれています）
- テクスチャは `public/` フォルダに配置してください
- モデルは片面（平面）で作成することを推奨します

## 次のステップ

1. FBX モデルとテクスチャを `public/` フォルダに配置
2. `worldPipelineModule.js` でモデルを読み込み
3. アニメーションループで `update(deltaTime)` を呼び出し
4. スクロール速度や不透明度を調整して最適な見た目を見つける
