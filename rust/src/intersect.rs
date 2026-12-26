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
#[allow(unused_variables)] // remove once implemented
pub fn intersect(origin: Point, dir: Point, a: Point, b: Point) -> Option<Point> {
    todo!("make `cargo test --test intersect` pass")
}
