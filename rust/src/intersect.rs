/// A 2D point or direction. `Copy` means it is passed by value like an `int`:
/// the caller keeps its own, nothing is "moved".
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Point {
    pub x: f64,
    pub y: f64,
}

/// Point where the ray from `origin` along `dir` crosses the wall `a`-`b`.
///
/// - `None` if the ray and the wall are parallel (or the wall has zero length).
/// - The wall's endpoints do not count: 0 < t < 1, where hit = a + t·(b − a).
/// - Only what is ahead of the ray counts: u > 0, where hit = origin + u·dir.
///
/// `Option<Point>` is Java's `Optional<Point>`, except the compiler makes every
/// caller handle `None`.
pub fn intersect(origin: Point, dir: Point, a: Point, b: Point) -> Option<Point> {
    // Direction of the ray taken between two points, as in the JavaScript version,
    // so that both round the same way.
    let ahead = Point {
        x: origin.x + dir.x,
        y: origin.y + dir.y,
    };
    let den = (a.x - b.x) * (origin.y - ahead.y) - (a.y - b.y) * (origin.x - ahead.x);
    if den == 0.0 {
        return None; // parallel
    }

    let t =
        ((a.x - origin.x) * (origin.y - ahead.y) - (a.y - origin.y) * (origin.x - ahead.x)) / den;
    let u = -((a.x - b.x) * (a.y - origin.y) - (a.y - b.y) * (a.x - origin.x)) / den;

    // `if` is an expression: its value is what the function returns (no `return`).
    if t > 0.0 && t < 1.0 && u > 0.0 {
        Some(Point {
            x: a.x + t * (b.x - a.x),
            y: a.y + t * (b.y - a.y),
        })
    } else {
        None
    }
}
