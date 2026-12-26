const test = require('node:test');
const assert = require('node:assert/strict');
const raycast = require('../src/raycast.js');
const { radians, readCases, toNumber, assertClose } = require('./helpers.js');

for (const [name, ...fields] of readCases('intersect.csv')) {
    test(`intersect: ${name}`, () => {
        const hit = raycast.intersect(...fields.slice(0, 8).map(Number));
        if (fields[8] === 'none') {
            assert.equal(hit, null);
            return;
        }
        assert.ok(hit, 'expected a hit');
        assertClose(assert, hit.x, Number(fields[8]), 'x');
        assertClose(assert, hit.y, Number(fields[9]), 'y');
    });
}

for (const [name, distance, ray, heading, expected] of readCases('fisheye.csv')) {
    test(`fisheye: ${name}`, () => {
        const actual = raycast.correctFisheye(Number(distance), radians(Number(ray)), radians(Number(heading)));
        assertClose(assert, actual, Number(expected), 'distance');
    });
}

for (const [name, px, py, ray, heading, correct, walls, distance, hitX, hitY] of readCases('nearest.csv')) {
    test(`castRays: ${name}`, () => {
        const flat = walls ? walls.split(/[; ]/).map(Number) : [];
        const out = raycast.castRays(flat, [radians(Number(ray))], Number(px), Number(py),
            radians(Number(heading)), correct === '1');
        assertClose(assert, out[0], toNumber(distance), 'distance');
        if (hitX !== 'none') {
            assertClose(assert, out[1], Number(hitX), 'hit x');
            assertClose(assert, out[2], Number(hitY), 'hit y');
        }
    });
}
