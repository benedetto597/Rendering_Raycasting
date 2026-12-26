const fs = require('node:fs');
const path = require('node:path');

// Largest difference accepted between an expected value and either engine, in pixels.
const TOLERANCE = 1e-9;

const radians = degrees => degrees * Math.PI / 180;

function readCases(file) {
    return fs.readFileSync(path.join(__dirname, 'cases', file), 'utf8')
        .split(/\r?\n/)
        .filter(line => line && !line.startsWith('#'))
        .map(line => line.split(','));
}

const toNumber = text => (text === 'inf' ? Infinity : Number(text));

function assertClose(assert, actual, expected, label) {
    if (expected === Infinity) {
        assert.equal(actual, Infinity, label);
        return;
    }
    assert.ok(Math.abs(actual - expected) <= TOLERANCE, `${label}: ${actual} != ${expected}`);
}

module.exports = { TOLERANCE, radians, readCases, toNumber, assertClose };
