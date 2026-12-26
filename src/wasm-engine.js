// The same castRays() as raycast.js, computed by rust/ compiled to WebAssembly.
const raycastWasm = (() => {
    const MAX_WALLS = 64;
    const MAX_RAYS = 1024; // the field-of-view slider tops out at 540 rays

    // Takes the bytes of raycast.wasm and resolves to an engine.
    async function instantiate(bytes) {
        const { instance } = await WebAssembly.instantiate(bytes);
        const { memory, alloc, cast_rays } = instance.exports;
        const wallsAt = alloc(MAX_WALLS * 4);
        const anglesAt = alloc(MAX_RAYS);
        const outAt = alloc(MAX_RAYS * 3);
        // A view over WebAssembly memory. Rebuilt per call: growing the memory invalidates old views.
        const view = (address, length) => new Float64Array(memory.buffer, address, length);

        // The returned array is reused: read it before calling castRays again.
        function castRays(walls, angles, px, py, heading, correct) {
            if (walls.length > MAX_WALLS * 4 || angles.length > MAX_RAYS) {
                throw new RangeError(`at most ${MAX_WALLS} walls and ${MAX_RAYS} rays`);
            }
            view(wallsAt, walls.length).set(walls);
            view(anglesAt, angles.length).set(angles);
            cast_rays(wallsAt, walls.length / 4, anglesAt, angles.length, px, py, heading, correct ? 1 : 0, outAt);
            return view(outAt, angles.length * 3);
        }

        return { name: 'wasm', castRays };
    }

    // Rejects if the file cannot be fetched or compiled; the caller keeps using JavaScript.
    async function load(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
        return instantiate(await response.arrayBuffer());
    }

    return { instantiate, load };
})();

if (typeof module !== 'undefined') module.exports = raycastWasm;
