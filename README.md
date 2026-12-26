# Rendering Raycasting

![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![p5.js](https://img.shields.io/badge/p5.js-1.4.1-ED225D?logo=p5dotjs&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-WebAssembly-000000?logo=rust&logoColor=white)
[![CI](https://github.com/benedetto597/Rendering_Raycasting/actions/workflows/ci.yml/badge.svg)](https://github.com/benedetto597/Rendering_Raycasting/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/Live%20demo-Vercel-brightgreen)](https://rendering-raycasting.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

An interactive real-time 2.5D raycasting engine drawn with p5.js, with the ray math written in Rust and compiled to WebAssembly (and a JavaScript fallback). It renders a top-down 2D visibility map alongside a live first-person pseudo-3D perspective view with fisheye distortion correction and inverse-square distance shading.

> Built in April 2022 as a real-time computer graphics study in JavaScript and HTML5 Canvas; the ray math was ported to Rust in December 2026.

**🔗 Live demo:** https://rendering-raycasting.vercel.app

![Rendering Raycasting split-screen view showing 2D ray casting on the left and pseudo-3D projection on the right](docs/assets/screenshot.png)

## Overview

Raycasting is a fast semi-3D rendering technique popularized by classic games such as *Wolfenstein 3D*. Unlike full 3D raytracing (which simulates reflections, refractions, and shadows across arbitrary 3D geometry), raycasting computes one 2D intersection per vertical screen column, making it lightweight enough to run smoothly in real time on minimal hardware.

This project supersedes the archived [2D_Raycasting](https://github.com/benedetto597/2D_Raycasting) repository. Whereas the earlier prototype cast a full 360° ring of rays in 2D space, **Rendering Raycasting** restricts the viewer to a configurable forward field of view (FOV), computes corrected perpendicular wall distances, and projects each ray into a vertical slice on the right half of the canvas.

## Features

- **Side-by-side 2D/3D viewport:** An 800×400 canvas split into a 400×400 top-down 2D map (left) and a 400×400 first-person pseudo-3D projection (right).
- **Procedural wall generation:** Spawns 5 randomized interior line-segment walls enclosed by 4 outer arena boundaries on every page load.
- **Analytical ray–segment intersection:** Casts rays against every boundary using parametric line-intersection equations and retains the nearest hit per ray.
- **Fisheye distortion correction:** Projects Euclidean hit distances onto the camera heading axis (`distance * |cos(rayAngle - heading)|`) to keep flat walls straight; holding down the mouse button temporarily disables the correction for visual comparison.
- **Distance-based shading and scaling:** Maps squared distance inversely to grayscale brightness (`255` to `0`) and maps linear distance inversely to wall slice height (`400` down to `0`).
- **Interactive controls:** Real-time keyboard rotation and forward/backward movement, plus an on-screen slider to adjust the Field of View from `0°` to `360°`.
- **Rust in the browser, optional:** the ray math runs as WebAssembly and falls back to JavaScript if the module cannot load.
- **No build step to run it:** static files only; `p5.js` and the compiled `.wasm` are committed.

## Architecture

Each frame, p5.js's `draw()` loop reads the keyboard, moves the `Particle`, and passes the walls and ray angles to the active engine. Both engines expose the same `castRays()`; everything that draws stays in JavaScript.

```mermaid
flowchart LR
    Input["Keyboard and FOV slider"] --> Sketch["Main loop<br/>(src/sketch.js)"]
    Sketch --> Particle["Particle<br/>(src/particle.js)"]
    Particle --> Engine{"WebAssembly<br/>loaded?"}
    Engine -- yes --> Wasm["rust/ compiled to<br/>wasm/raycast.wasm"]
    Engine -- no --> Js["src/raycast.js"]
    Wasm --> Hits["Nearest hit per ray<br/>(distance, x, y)"]
    Js --> Hits
    Hits --> Render2D["Left viewport<br/>(2D map and rays)"]
    Hits --> Render3D["Right viewport<br/>(3D wall slices)"]
```

| File | Responsibility |
|---|---|
| `src/sketch.js` | Canvas, random walls, FOV slider, `draw()` loop, 3D slice projection; picks the engine. |
| `src/particle.js` (`Particle`) | Viewer position, heading and FOV; calls the engine and draws the rays. |
| `src/ray.js`, `src/boundary.js` | A ray and a wall segment, as drawn on the 2D map. |
| `src/raycast.js` | Ray–segment intersection, nearest wall and fisheye correction in JavaScript. |
| `src/wasm-engine.js` | Loads `wasm/raycast.wasm` and copies numbers in and out of its memory. |
| `rust/src/` | The same math in Rust (`intersect.rs`, `lib.rs`) and its exports (`ffi.rs`). |

## Rust and WebAssembly

**Plain exports instead of `wasm-bindgen`:** only numbers cross the boundary, through buffers in the module's memory. That means no generated glue, no crates and no tool besides `cargo`.

If the module cannot be fetched or compiled (for example when `index.html` is opened from disk), the demo stays on JavaScript and logs a console warning. Add `?engine=js` to the URL to force JavaScript.

After changing anything in `rust/`, rebuild and commit the binary (needs `rustup target add wasm32-unknown-unknown`):

```bash
node scripts/build-wasm.js
```

## Tests

The cases in `tests/cases/*.csv` (parallel rays, walls behind the ray, segment endpoints, fisheye correction, nearest wall) are read by both the JavaScript and the Rust tests. A parity test also compares both engines on 500 random scenes. The declared tolerance is **1e-9 pixels**.

```bash
node --test                 # JavaScript, committed WebAssembly, parity
cd rust && cargo test       # Rust
```

## Performance

Measured with `scripts/measure.py`: Chromium 159 headless on one Windows 11 machine that was also running other work, 5 interleaved rounds, same walls for every variant. Median of the rounds, with the range in brackets. Taken at `ab38ed2`: since then, rays behind the heading stop at the nearest wall, so a new run at 360° draws shorter rays and gives other numbers.

| Whole frame (ms) | FOV 45° (68 rays) | FOV 360° (540 rays) |
|---|---|---|
| Before the port (`87a8baa`) | 4.29 [4.20–4.59] | 30.74 [30.09–36.10] |
| JavaScript engine | 4.07 [4.05–5.25] | 28.92 [28.79–34.92] |
| WebAssembly engine | 4.01 [3.89–4.54] | 29.27 [28.72–31.05] |

| Ray math only (µs per frame) | FOV 45° | FOV 360° |
|---|---|---|
| JavaScript | 43.1 [41.6–47.7] | 319.9 [315.7–340.6] |
| WebAssembly | 15.6 [15.4–16.0] | 121.0 [118.9–127.5] |

**Rust makes the ray math about 2.7 times faster and the frame no faster.** The math was only about 1% of a frame; drawing on the canvas takes the rest, so the frame times overlap. Headless rendering differs from a normal browser window, so compare the rows, not the absolute numbers.

## Tech stack

| Layer | Technology |
|---|---|
| Rendering & input loop | p5.js 1.4.1 (bundled in `pkg/p5.js`) |
| Ray math | Rust → WebAssembly, with a vanilla JavaScript fallback |
| Tests and CI | `node:test`, `cargo test`, `clippy`, GitHub Actions |
| Markup | HTML5 |
| Deployment | Vercel (static hosting) |

## Getting started

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Safari)
- Python 3 or Node.js to serve over `http://localhost` (WebAssembly does not load from a file opened directly)
- Only to change the math: Node.js 24 and Rust 1.88 or later

### Run locally

```bash
git clone https://github.com/benedetto597/Rendering_Raycasting.git
cd Rendering_Raycasting

# Option 1: serve over HTTP (recommended)
python3 -m http.server 8000     # Windows: py -m http.server 8000
# Then open http://localhost:8000 in your browser

# Option 2: open index.html directly in your browser (runs on the JavaScript engine)
```

## Usage

| Control | Action |
|---|---|
| `↑` / `↓` Arrow keys | Move forward / backward along the current heading (`±1 px/frame`) |
| `←` / `→` Arrow keys | Rotate the viewer's heading (`±0.05 rad/frame`) |
| **FOV slider** (below canvas) | Adjust the field of view between `0°` and `360°` (default `45°`) |
| **Hold mouse button** | Temporarily disable cosine fisheye correction to inspect raw Euclidean distance projection |

### References

- [Lode's Computer Graphics Tutorial — Raycasting](https://lodev.org/cgtutor/raycasting.html)
- [The Coding Train — Coding Challenge #146: Rendering Raycasting](https://www.youtube.com/watch?v=vYgIKn7iDH8)
- [p5.js Getting Started Documentation](https://p5js.org/get-started/)

## Project structure

```text
Rendering_Raycasting/
├── index.html          # Entry point loading p5.js and the scripts
├── src/                # Sketch, particle, ray, wall and both engine wrappers
├── rust/               # The ray math in Rust and its tests
├── wasm/raycast.wasm   # Compiled from rust/, committed because hosting is static
├── tests/              # Node tests and the cases shared with Rust
├── scripts/            # build-wasm.js and measure.py
├── css/                # Styles and the Instrument Sans font (OFL)
├── pkg/                # Bundled p5.js v1.4.1
├── docs/assets/        # Screenshot
└── LICENSE             # MIT license
```

## Roadmap

- Add collision detection so the viewer cannot walk through walls.
- Symmetrize the FOV ray sweep (`-fov / 2` to `+fov / 2`) and add configurable ray density for sharper 3D columns.
- Switch to a 2D grid map with DDA traversal, wall textures, and distinct floor/ceiling shading.

## License

[MIT](LICENSE) © 2022 Edgar Benedetto
