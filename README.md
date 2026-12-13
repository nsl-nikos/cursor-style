
<div align="center">

# cursor-style


![npm version](https://img.shields.io/npm/v/cursor-style)
![npm downloads](https://img.shields.io/npm/dm/cursor-style)
![license](https://img.shields.io/npm/l/cursor-style)
![ci](https://github.com/nsl-nikos/cursor-style/actions/workflows/ci.yml/badge.svg)


Started as a personal need for a custom cursor. Now it features six unique types, extensive customization options, and maintains smooth 60 FPS performance at only 16 KB.


</div>


## What's New in v1.6.0

- Cursor moves without re-rendering react, everything runs in one animation loop
- About 3x less JS while the mouse moves, nothing runs while it is idle
- Same speed on 120hz+ screens
- Hover scale works on icons and text inside links and buttons
- Hover and magnet update while scrolling
- Cursor hides when the mouse leaves the window
- Fixed cursor two going under modals
- Fixed cursor five image flying in from the corner the first time
- `CustomCursorProps` type exported


## Installation

```bash
npm install cursor-style
```



## Quick Start

```tsx
import { CustomCursor } from "cursor-style";

function App() {
  return (
    <div>
      <CustomCursor type="one" size={5} bgColor="white" clickEffect="pulse" />
      {/* Your content here */}
    </div>
  );
}
```



## Available Cursor Types

The library includes six different cursor types:

| Type | Description |
|------|-------------|
| **one** | Simple filled circle - clean and customizable |
| **two** | Dot with outline ring - two parts you can style independently |
| **three** | Outline-only circle with transparent center |
| **four** | Crosshair with rotation, tilt, and transform effects |
| **five** | Image hover system with dynamic positioning |
| **six** | Morphing cursor that adapts to element shapes |



## Usage Examples

**Basic Cursor**
```tsx
<CustomCursor type="one" size={5} bgColor="white" />
```

**Dot + Outline**
```tsx
<CustomCursor type="two" sizeDot={1} sizeOutline={4} delay={15} />
```

**Image Hover**
```tsx
<CustomCursor type="five" showImages imageSize={30} imageFollowDelay={20} />
<span data-cursor-image="/path/to/image.jpg">Hover me</span>
```

**Morphing Cursor**
```tsx
<CustomCursor type="six" baseSize={2} morphDuration={25} />
```



## Features

Click effects, magnetic attraction, image previews, mix blend modes, full TypeScript support with discriminated unions. See full [documentation](https://cursor-style.xyz) for API reference, advanced techniques, and performance optimization.

---

## Common Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `"one"` \| `"two"` \| `"three"` \| `"four"` \| `"five"` \| `"six"` | Required | Cursor variant |
| `size` | `0-100` | per type | Base size (×10 internally) |
| `delay` | `0-50` | per type | Movement delay |
| `scaleOnHover` | `-10 to 10` | per type | Scale on hover |
| `clickEffect` | `"pulse"` \| `"ripple"` \| `"fade"` | - | Click animation |
| `clickEffectColor` | `string` | `"white"` | Click effect color |
| `clickEffectSize` | `0-100` | `1.5` | Click effect size (×10 internally) |
| `clickEffectDuration` | `0-100` | `30` | Click duration (×10 internally) |
| `magnetEffect` | `boolean` | `false` | Magnetic attraction |
| `magnetStrength` | `0-50` | `2` | Magnet strength |
| `magnetRange` | `0-50` | `10` | Magnet range (×10 internally) |
| `magnetClassName` | `string` | `"cursor-magnet"` | Target class |
| `magnetType` | `"attract"` \| `"repel"` | `"attract"` | Magnet behavior |
| `useMixBlendDifference` | `boolean` | `true` | Blend mode |
| `overrideOpacity` | `0-1` | - | Custom opacity |

Each cursor type has specific props. See [documentation](https://cursor-style.xyz) for complete API reference.

---

<div align="center">

**[Documentation](https://cursor-style.xyz)** • **[GitHub](https://github.com/nsl-nikos/cursor-style)** • **[NPM](https://www.npmjs.com/package/cursor-style)**

MIT © [nsl-nikos](https://github.com/nsl-nikos)

</div>
