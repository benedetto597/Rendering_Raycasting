# Checkpoint 2026-12-25 — rama feat/rust-wasm-raycast (sin push)

## Hecho
- `scketch.js` renombrado a `sketch.js`.
- Cálculo separado en `src/raycast.js`; 27 pruebas con `node --test tests/raycast.test.js`.
- Crate en `rust/`: esqueleto (b51aa0e), intersección en commit aparte (1f749cf; revertirlo para escribirla a mano),
  `correct_fisheye` y `cast_rays` con los mismos casos CSV.

## Pendiente
1. Exportar `alloc` y `cast_rays` por FFI (sin wasm-bindgen: la interfaz son solo números en un búfer compartido,
   cero crates y cero herramientas extra).
2. `rustup target add wasm32-unknown-unknown`; script que compile y copie a `wasm/raycast.wasm` (se versiona:
   Vercel no compila). Revisar que el binario no contenga rutas locales.
3. `src/wasm-engine.js` con respaldo a JS (`?engine=js` para forzarlo) y prueba de paridad JS/WASM (tolerancia 1e-9).
4. Medir el cuadro (original `87a8baa`, JS, WASM) con Chromium de Playwright (Python) y publicarlo en el README.
5. CI (node --test, cargo test, clippy, build wasm), `css/fonts/OFL.txt` desde demo-design-kit/fonts, README.
6. Verificar la demo en navegador (aún NO comprobada tras el refactor) y el respaldo.

## Siguiente paso exacto
Añadir el módulo FFI en `rust/src/lib.rs` y escribir la prueba de paridad `tests/parity.test.js`.

## Notas
- Un push a `main` despliega solo en Vercel producción. Pedir permiso antes de push, merge o PR.
- Fuera de alcance, visto en el código: con FOV > 90° los rayos traseros dan distancia negativa y eligen la pared
  más lejana (caso `behind_heading_picks_farthest`); el abanico es asimétrico (-fov a fov/2); `Ray.looAt` no se usa.
