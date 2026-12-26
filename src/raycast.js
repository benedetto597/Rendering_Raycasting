// Ray math with no p5 and no DOM, shared by the demo and the Node tests.
// rust/src/ mirrors these functions; tests/cases/ feeds both.
const raycastJs = (() => {
    // Point where the ray from (px,py) along (dx,dy) crosses the wall (x1,y1)-(x2,y2), or null.
    function intersect(px, py, dx, dy, x1, y1, x2, y2) {
        const x4 = px + dx;
        const y4 = py + dy;
        const den = (x1 - x2) * (py - y4) - (y1 - y2) * (px - x4);
        if (den === 0) return null; // parallel

        const t = ((x1 - px) * (py - y4) - (y1 - py) * (px - x4)) / den;
        const u = -((x1 - x2) * (y1 - py) - (y1 - y2) * (x1 - px)) / den;
        if (t > 0 && t < 1 && u > 0) {
            return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) };
        }
        return null;
    }

    // Distance from the hit to the viewer's plane. Math.abs keeps it positive for rays
    // behind the heading; a negative one would make the farthest wall look nearest.
    function correctFisheye(distance, rayAngle, heading) {
        return distance * Math.abs(Math.cos(rayAngle - heading));
    }

    // walls: [x1,y1,x2,y2, ...]; angles: radians. Returns [distance, hitX, hitY] per ray,
    // with distance Infinity when the ray hits nothing.
    function castRays(walls, angles, px, py, heading, correct) {
        const out = new Float64Array(angles.length * 3);
        for (let i = 0; i < angles.length; i++) {
            const dx = Math.cos(angles[i]);
            const dy = Math.sin(angles[i]);
            let record = Infinity;
            let hitX = 0;
            let hitY = 0;
            for (let w = 0; w < walls.length; w += 4) {
                const pt = intersect(px, py, dx, dy, walls[w], walls[w + 1], walls[w + 2], walls[w + 3]);
                if (!pt) continue;
                let distance = Math.sqrt((pt.x - px) * (pt.x - px) + (pt.y - py) * (pt.y - py));
                if (correct) distance = correctFisheye(distance, angles[i], heading);
                if (distance < record) {
                    record = distance;
                    hitX = pt.x;
                    hitY = pt.y;
                }
            }
            out[3 * i] = record;
            out[3 * i + 1] = hitX;
            out[3 * i + 2] = hitY;
        }
        return out;
    }

    return { name: 'js', intersect, correctFisheye, castRays };
})();

if (typeof module !== 'undefined') module.exports = raycastJs;
