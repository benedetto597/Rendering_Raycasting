# Rendering Raycasting

![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![p5.js](https://img.shields.io/badge/p5.js-1.4.1-ED225D?logo=p5dotjs&logoColor=white)
[![Live demo](https://img.shields.io/badge/Live%20demo-Vercel-brightgreen)](https://rendering-raycasting.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

An interactive real-time 2.5D raycasting engine built with vanilla JavaScript and p5.js. It renders a top-down 2D visibility map alongside a live first-person pseudo-3D perspective view with fisheye distortion correction and inverse-square distance shading.

> Built in April 2022 as a real-time computer graphics study in JavaScript and HTML5 Canvas.

**🔗 Live demo:** https://rendering-raycasting.vercel.app

![Rendering Raycasting split-screen view showing 2D ray casting on the left and pseudo-3D projection on the right](docs/assets/screenshot.png)

## Overview

Raycasting is a fast semi-3D rendering technique popularized by classic games such as *Wolfenstein 3D*. Unlike full 3D raytracing (which simulates reflections, refractions, and shadows across arbitrary 3D geometry), raycasting computes one 2D intersection per vertical screen column, making it lightweight enough to run smoothly in real time on minimal hardware.

This project supersedes the archived [2D_Raycasting](https://github.com/benedetto597/2D_Raycasting) repository. Whereas the earlier prototype cast a full 360° ring of rays in 2D space, **Rendering Raycasting** restricts the viewer to a configurable forward field of view (FOV), computes corrected perpendicular wall distances, and projects each ray into a vertical slice on the right half of the canvas.

## Features

- **Side-by-side 2D/3D viewport:** An 800×400 canvas split into a 400×400 top-down 2D map (left) and a 400×400 first-person pseudo-3D projection (right).
- **Procedural wall generation:** Spawns 5 randomized interior line-segment walls enclosed by 4 outer arena boundaries on every page load.
- **Analytical ray–segment intersection:** Casts rays against every boundary using parametric line-intersection equations and retains the nearest hit per ray.
- **Fisheye distortion correction:** Projects Euclidean hit distances onto the camera heading axis (`distance * cos(rayAngle - heading)`) to keep flat walls straight; holding down the mouse button temporarily disables the correction for visual comparison.
- **Distance-based shading and scaling:** Maps squared distance inversely to grayscale brightness (`255` to `0`) and maps linear distance inversely to wall slice height (`400` down to `0`).
- **Interactive controls:** Real-time keyboard rotation and forward/backward movement, plus an on-screen slider to adjust the Field of View from `0°` to `360°`.
- **Zero build step:** Self-contained static HTML/JS app with `p5.js` bundled locally.

## Architecture

Each frame in p5.js's `draw()` loop reads keyboard state, updates the `Particle` observer, casts its fan of `Ray` instances against all `Boundary` segments, and converts the resulting distance array into vertical slices for the 3D viewport.

```mermaid
flowchart LR
    Input["Keyboard and FOV Slider<br/>(Arrow keys, range input)"] --> Sketch["Main Loop<br/>(src/scketch.js)"]
    Sketch --> Particle["Particle Observer<br/>(src/particle.js)"]
    Particle --> Rays["Ray Fan<br/>(src/ray.js)"]
    Walls["Boundary Segments<br/>(src/boundary.js)"] --> Intersect["Parametric Intersection<br/>(Ray.cast)"]
    Walls --> Render2D
    Rays --> Intersect
    Intersect --> Correct["Nearest Hit and Fisheye Fix<br/>(dist * cos angle)"]
    Correct --> Render2D["Left Viewport 400x400<br/>(Top-down 2D map and rays)"]
    Correct --> Scene["Scene Distance Array"]
    Scene --> Render3D["Right Viewport 400x400<br/>(Vertical 3D wall slices)"]
```

| File / Class | Responsibility |
|---|---|
| `index.html` | Loads bundled `p5.js` and the four sketch/entity scripts in order. |
| `src/scketch.js` | Initializes the 800×400 canvas, randomized `Boundary` walls, `Particle`, and FOV slider; drives the `draw()` loop, input handling, and 3D slice projection. |
| `src/particle.js` (`Particle`) | Holds viewer position, heading, and FOV; rotates/moves the viewer, casts rays via `look(walls)`, applies cosine fisheye correction, and returns the scene distance array. |
| `src/ray.js` (`Ray`) | Represents a directed ray from the viewer position and computes parametric ray–segment intersections (`cast(boundary)`). |
| `src/boundary.js` (`Boundary`) | Stores a 2D wall segment between vectors `a` and `b` and draws it on the 2D viewport. |

## Tech stack

| Layer | Technology |
|---|---|
| Rendering & input loop | p5.js 1.4.1 (bundled in `pkg/p5.js`) |
| Raycasting engine | Vanilla JavaScript (ES6 classes) |
| Markup | HTML5 |
| Deployment | Vercel (static hosting) |

## Getting started

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Safari)
- Optional: Python 3 or Node.js if you prefer serving over `http://localhost` instead of opening the HTML file directly

### Run locally

```bash
git clone https://github.com/benedetto597/Rendering_Raycasting.git
cd Rendering_Raycasting

# Option 1: serve over HTTP (recommended)
python3 -m http.server 8000     # Windows: py -m http.server 8000
# Then open http://localhost:8000 in your browser

# Option 2: open index.html directly in your browser
```

## Usage

| Control | Action |
|---|---|
| `↑` / `↓` Arrow keys | Move forward / backward along the current heading (`±1 px/frame`) |
| `←` / `→` Arrow keys | Rotate the viewer's heading (`±0.05 rad/frame`) |
| **FOV slider** (below canvas) | Adjust the field of view between `0°` and `360°` (default `45°`) |
| **Hold mouse button** | Temporarily disable cosine fisheye correction to inspect raw Euclidean distance projection |

> **Tip:** On initial load the particle spawns at `(400, 200)` on the right border of the 2D arena facing outward. Press `↓` to step into the room and `←` / `→` to turn toward the interior walls.

### References

- [Lode's Computer Graphics Tutorial — Raycasting](https://lodev.org/cgtutor/raycasting.html)
- [The Coding Train — Coding Challenge #146: Rendering Raycasting](https://www.youtube.com/watch?v=vYgIKn7iDH8)
- [p5.js Getting Started Documentation](https://p5js.org/get-started/)

## Project structure

```text
Rendering_Raycasting/
├── index.html          # Entry point loading p5.js and engine scripts
├── src/
│   ├── scketch.js      # p5.js setup/draw loop, controls, and 3D slice renderer
│   ├── particle.js     # Viewer state, movement, FOV, and ray-casting pass
│   ├── ray.js          # Parametric 2D ray–line-segment intersection
│   └── boundary.js     # 2D wall segment primitive
├── pkg/
│   ├── p5.js           # Bundled p5.js v1.4.1 (unminified, loaded by index.html)
│   └── p5.min.js       # Bundled p5.js v1.4.1 (minified)
├── docs/
│   └── assets/
│       └── screenshot.png  # Application screenshot embedded in README
└── LICENSE             # MIT license
```

## Roadmap

- Spawn the viewer centered inside the 2D arena (`sceneW / 2, sceneH / 2`) with collision detection so the player cannot walk through walls.
- Symmetrize the FOV ray sweep (`-fov / 2` to `+fov / 2`) and add configurable ray density for sharper 3D columns.
- Switch to a 2D grid map with DDA traversal, wall textures, and distinct floor/ceiling shading.

## License

[MIT](LICENSE) © 2022 Edgar Benedetto
