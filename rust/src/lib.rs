mod ffi;
mod intersect;

pub use intersect::{Point, intersect};

impl From<(f64, f64)> for Point {
    fn from((x, y): (f64, f64)) -> Self {
        Point { x, y }
    }
}

/// Distance from the hit to the viewer's plane. `abs` keeps it positive for rays
/// behind the heading; a negative one would make the farthest wall look nearest.
pub fn correct_fisheye(distance: f64, ray_angle: f64, heading: f64) -> f64 {
    distance * (ray_angle - heading).cos().abs()
}

/// `walls` is [x1, y1, x2, y2, ...]; angles are radians. Writes [distance, hit x, hit y]
/// per ray into `out`, with an infinite distance when the ray hits nothing.
/// `&[f64]` is a borrowed view of an array, `&mut [f64]` one we may write to.
pub fn cast_rays(
    walls: &[f64],
    angles: &[f64],
    origin: Point,
    heading: f64,
    correct: bool,
    out: &mut [f64],
) {
    // as_chunks splits a slice into fixed-size arrays (plus a remainder we ignore).
    for (&angle, slot) in angles.iter().zip(out.as_chunks_mut::<3>().0) {
        let dir = Point::from((angle.cos(), angle.sin()));
        let mut record = f64::INFINITY;
        let mut nearest = Point::from((0.0, 0.0));

        for &[x1, y1, x2, y2] in walls.as_chunks::<4>().0 {
            let a = Point::from((x1, y1));
            let b = Point::from((x2, y2));
            // `let ... else`: unwrap the Option or skip to the next wall.
            let Some(hit) = intersect(origin, dir, a, b) else {
                continue;
            };
            let (dx, dy) = (hit.x - origin.x, hit.y - origin.y);
            let mut distance = (dx * dx + dy * dy).sqrt();
            if correct {
                distance = correct_fisheye(distance, angle, heading);
            }
            if distance < record {
                record = distance;
                nearest = hit;
            }
        }
        *slot = [record, nearest.x, nearest.y];
    }
}
