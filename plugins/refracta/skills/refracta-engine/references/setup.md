# Setup

```sh
npm install vgpu @vgpu/wgsl
```

`.wgsl` files need a loader and types. Skip this page if the project uses only CSS glass and WebGL2 pieces.

## Next.js with Turbopack

```ts
// next.config.ts
import { wgslTurbopackRule } from "@vgpu/wgsl/next";

export default { turbopack: { rules: { "*.wgsl": wgslTurbopackRule({ minify: true }) } } };
```

## Vite

```ts
// vite.config.ts
import { wgslVitePlugin } from "@vgpu/wgsl/loader-vite";

export default { plugins: [react(), wgslVitePlugin({ minify: true })] };
```

## webpack

```js
module: { rules: [{ test: /\.wgsl$/, loader: "@vgpu/wgsl/loader-webpack" }] }
```

## Types

```ts
// vgpu-env.d.ts
/// <reference types="vgpu/client" />
```

## Provider

```tsx
<body className="rf-page">
  <GraphicsProvider />
  {children}
</body>
```

The kit was built and tested with Next.js 16.5.3, React 19.3.1, vgpu 0.7.1 and TypeScript 6.0.3. The Vite form was tested with Vite 8.4.6 and `@vitejs/plugin-react`. The webpack form comes from the vgpu documentation and was not tested here. The components use `process.env.NODE_ENV`, which Next.js, Vite and webpack replace at build time.
