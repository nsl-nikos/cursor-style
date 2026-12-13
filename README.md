<div align="center">

<img src="https://raw.githubusercontent.com/nsl-nikos/cursor-style/main/assets/banner.svg" alt="cursor-style, custom cursors for react" width="100%">

<br>

[![npm version](https://img.shields.io/npm/v/cursor-style?style=flat-square&color=000&labelColor=222)](https://www.npmjs.com/package/cursor-style)
[![npm downloads](https://img.shields.io/npm/dm/cursor-style?style=flat-square&color=000&labelColor=222)](https://www.npmjs.com/package/cursor-style)
[![ci](https://img.shields.io/github/actions/workflow/status/nsl-nikos/cursor-style/ci.yml?style=flat-square&label=ci&color=000&labelColor=222)](https://github.com/nsl-nikos/cursor-style/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/cursor-style?style=flat-square&color=000&labelColor=222)](https://github.com/nsl-nikos/cursor-style/blob/main/LICENSE)

**[Website](https://cursor-style.xyz)** · **[Docs](https://cursor-style.xyz/docs)** · **[Migrating from 1.x](#migrating-from-1x)**

</div>

<br>

Started as a personal need for a custom cursor. Now it has six cursor types, click effects, a magnet effect and image previews, in about 5 KB gzipped with no dependencies. Works with React 18 and 19, Next.js included.


## What's New in v2.0

- Sizes are in px and durations in ms, no more ×10 values
- `scaleOnHover` is a plain multiplier (1 = no change, 2 = double)
- Props take any number, not only whole numbers in a range
- `imageFollowDelay` sets how much the image trails, same scale as `delay`
- Hidden on touch screens
- Fixed cursor four tilting when it first shows up
- Warning in dev when a value still looks like 1.x
- Also since 1.6: one animation loop for every cursor, nothing re-renders while the mouse moves

Coming from 1.x? See [Migrating from 1.x](#migrating-from-1x), or paste your code in the [converter](https://cursor-style.xyz/migrate).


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
      <CustomCursor type="one" size={50} clickEffect="pulse" />
      {/* Your content here */}
    </div>
  );
}
```

It already has `"use client"`, so in the Next.js app router you can put it straight in your layout.


## Cursor Types

| Type | Description |
|------|-------------|
| **one** | Filled circle that grows over links and buttons |
| **two** | Dot on the mouse with a ring trailing behind |
| **three** | Outline circle |
| **four** | Crosshair that tilts with the movement and turns into an x over buttons |
| **five** | Shows an image preview when hovering elements with `data-cursor-image` |
| **six** | Circle that wraps around the button or link you hover |


## Usage Examples

**Basic Cursor**
```tsx
<CustomCursor type="one" size={50} bgColor="white" />
```

**Dot + Outline**
```tsx
<CustomCursor type="two" sizeDot={10} sizeOutline={40} delay={15} />
```

**Crosshair**
```tsx
<CustomCursor type="four" lineLength={30} tiltIntensity={30} />
```

**Image Hover**
```tsx
<CustomCursor type="five" showImages imageSize={300} imageFollowDelay={40} />
<a data-cursor-image="/projects/one.jpg">Project one</a>
```

**Morphing Cursor**
```tsx
<CustomCursor type="six" baseSize={20} morphDuration={250} />
```

**Magnet + Click Effect**
```tsx
<CustomCursor type="one" magnetEffect magnetRange={120} clickEffect="ripple" />
<button className="cursor-magnet">Buy</button>
```


## Props

Every type takes these:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `"one"` \| `"two"` \| `"three"` \| `"four"` \| `"five"` \| `"six"` | required | Cursor type |
| `size` | `number` | per type | Size in px (one, three, five) |
| `delay` | `number` | per type | How much it trails behind the mouse, 0 to 50 |
| `scaleOnHover` | `number` | per type | Scale over links and buttons, 1 = no change |
| `useMixBlendDifference` | `boolean` | `true` | Blend with the page so it shows on any background |
| `clickEffect` | `"pulse"` \| `"ripple"` \| `"fade"` | - | Animation on click |
| `clickEffectColor` | `string` | `"white"` | Click effect color |
| `clickEffectSize` | `number` | `30` | Click effect size in px |
| `clickEffectDuration` | `number` | `300` | Click effect duration in ms |
| `magnetEffect` | `boolean` | `false` | Pull the cursor towards elements with the magnet class |
| `magnetStrength` | `number` | `20` | How hard it pulls, roughly in px |
| `magnetRange` | `number` | `100` | Distance in px where it starts pulling |
| `magnetClassName` | `string` | `"cursor-magnet"` | Class of the magnet elements |
| `magnetType` | `"attract"` \| `"repel"` | `"attract"` | Pull in or push away |
| `overrideOpacity` | `number` | - | Force the opacity (0 to 1), for your own fade in and out |

<details>
<summary><b>one</b></summary>

| Prop | Default | Description |
|------|---------|-------------|
| `size` | `50` | Size in px |
| `bgColor` | `"white"` | Color |
| `delay` | `30` | |
| `scaleOnHover` | `1.9` | |

</details>

<details>
<summary><b>two</b></summary>

| Prop | Default | Description |
|------|---------|-------------|
| `sizeDot` | `10` | Dot size in px |
| `sizeOutline` | `40` | Ring size in px |
| `bgColorDot` | `"white"` | Dot color |
| `bgColorOutline` | `"white"` | Ring color |
| `delay` | `40` | Only the ring trails, the dot stays on the mouse |
| `scaleOnHover` | `1.45` | |

</details>

<details>
<summary><b>three</b></summary>

| Prop | Default | Description |
|------|---------|-------------|
| `size` | `40` | Size in px |
| `bgColor` | `"white"` | Color |
| `delay` | `35` | |
| `scaleOnHover` | `1` | |

</details>

<details>
<summary><b>four</b></summary>

| Prop | Default | Description |
|------|---------|-------------|
| `lineColor` | `"white"` | Color |
| `lineThickness` | `2` | Line thickness in px |
| `lineLength` | `30` | Line length in px |
| `tiltEffect` | `true` | Tilt towards where the mouse moves |
| `tiltIntensity` | `20` | Tilt amount in percent |
| `hoverTransform` | `true` | Turn into an x over links and buttons |
| `rotateAnimation` | `false` | Keep spinning |
| `delay` | `20` | |
| `scaleOnHover` | `1.9` | |

</details>

<details>
<summary><b>five</b></summary>

| Prop | Default | Description |
|------|---------|-------------|
| `size` | `30` | Size in px |
| `bgColor` | `"white"` | Color |
| `showImages` | `false` | Show the image from `data-cursor-image` on hover |
| `imageSize` | `300` | Image width in px |
| `imageFadeDuration` | `300` | Fade in and out in ms |
| `imageFollowDelay` | `45` | How much the image trails, 0 to 50 |
| `imageOffsetX` | `0` | Image offset in px, positive moves it right |
| `imageOffsetY` | `0` | Image offset in px, positive moves it down |
| `enableTextHoverEffect` | `false` | Keep the hovered text above the image |
| `delay` | `30` | |
| `scaleOnHover` | `1` | |

</details>

<details>
<summary><b>six</b></summary>

| Prop | Default | Description |
|------|---------|-------------|
| `baseSize` | `20` | Circle size in px |
| `bgColor` | `"white"` | Color |
| `morphDuration` | `200` | Morph animation in ms |
| `delay` | `25` | |
| `scaleOnHover` | `1` | |

</details>

The props type is exported too, for wrapping the cursor in your own component:

```tsx
import { CustomCursor, type CustomCursorProps } from "cursor-style";
```


## Tips

- The normal mouse pointer stays visible, hide it with `body { cursor: none; }` (and `a, button { cursor: none; }` if they set their own)
- Hover scale works on `a`, `button`, `input`, `textarea`, `[role="button"]` and anything with the `hoverable` class
- Cursor six also wraps around `select`, focusable elements and anything with `data-cursor-hover`
- The cursor hides when the mouse leaves the window and on touch screens


## Migrating from 1.x

Values that were multiplied internally are now the real px and ms values. In development the cursor warns once if a value still looks like 1.x. The [converter](https://cursor-style.xyz/migrate) does all of this for you.

| Prop | 1.x | 2.0 |
|------|-----|-----|
| `size`, `sizeDot`, `sizeOutline`, `baseSize`, `imageSize` | `size={5}` | `size={50}` (×10) |
| `imageOffsetX`, `imageOffsetY` | `imageOffsetX={2}` | `imageOffsetX={20}` (×10) |
| `clickEffectDuration`, `imageFadeDuration`, `morphDuration` | `morphDuration={20}` | `morphDuration={200}` (×10) |
| `magnetStrength`, `magnetRange` | `magnetRange={10}` | `magnetRange={100}` (×10) |
| `clickEffectSize` | `clickEffectSize={1.5}` | `clickEffectSize={30}` (×20) |
| `scaleOnHover` | `scaleOnHover={1}` (-10 to 10) | `scaleOnHover={1.9}` (1 + old × 0.9, or 1 + old × 0.09 when negative) |
| `imageFollowDelay` | only 0 or not 0 changed anything | 0 to 50 like `delay`, 45 is the old feel |

`delay`, `lineThickness`, `lineLength` and `tiltIntensity` work the same as before.

---

<div align="center">

**[Documentation](https://cursor-style.xyz)** • **[GitHub](https://github.com/nsl-nikos/cursor-style)** • **[NPM](https://www.npmjs.com/package/cursor-style)**

MIT © [nsl-nikos](https://github.com/nsl-nikos)

</div>
