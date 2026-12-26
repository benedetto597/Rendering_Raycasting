// The WebAssembly engine against the shared cases and against the JavaScript one.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raycastJs = require('../src/raycast.js');
const raycastWasm = require('../src/wasm-engine.js');
const { radians, readCases, toNumber, assertClose } = require('./helpers.js');

const binary = fs.readFileSync(path.join(__dirname, '..', 'wasm', 'raycast.wasm'));
const loading = raycastWasm.instantiate(binary);

for (const [name, px, py, ray, heading, correct, walls, distance, hitX, hitY] of readCases('nearest.csv')) {
    test(`wasm castRays: ${name}`, async () => {
        const wasm = await loading;
        const flat = walls ? walls.split(/[; ]/).map(Number) : [];
        const out = wasm.castRays(flat, [radians(Number(ray))], Number(px), Number(py),
            radians(Number(heading)), correct === '1');
        assertClose(assert, out[0], toNumber(distance), 'distance');
        if (hitX !== 'none') {
            assertClose(assert, out[1], Number(hitX), 'hit x');
            assertClose(assert, out[2], Number(hitY), 'hit y');
        }
    });
}

// Seeded generator (mulberry32), so a failure can be reproduced.
function random(seed) {
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

test('wasm matches JavaScript on 500 random scenes', async () => {
    const wasm = await loading;
    const next = random(1);
    let compared = 0;
    for (let scene = 0; scene < 500; scene++) {
        // Same shape as the demo: 5 random walls, the 4 borders, the particle's fan of rays.
        const walls = Array.from({ length: 20 }, () => next() * 400)
            .concat([0, 0, 400, 0, 400, 0, 400, 400, 400, 400, 0, 400, 0, 400, 0, 0]);
        const px = next() * 400;
        const py = next() * 400;
        const heading = next() * 20 - 10;
        const fov = Math.floor(next() * 361);
        const angles = [];
        for (let a = -fov; a < fov / 2; a++) angles.push(radians(a) + heading);
        const correct = scene % 2 === 0;

        const expected = raycastJs.castRays(walls, angles, px, py, heading, correct);
        const actual = wasm.castRays(walls, angles, px, py, heading, correct);
        assert.equal(actual.length, expected.length);
        expected.forEach((value, i) => assertClose(assert, actual[i], value, `scene ${scene}, value ${i}`));
        compared += angles.length;
    }
    assert.ok(compared > 100000, `only ${compared} rays compared`);
});

test('wasm refuses more rays than its buffers hold', async () => {
    const wasm = await loading;
    assert.throws(() => wasm.castRays([], new Array(1025).fill(0), 0, 0, 0, true), RangeError);
});
