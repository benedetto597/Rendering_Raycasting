use raycast::{Point, intersect};

// Same cases and tolerance as tests/raycast.test.js. `include_str!` embeds the
// file at compile time, so there is no file I/O and no CSV dependency.
const CASES: &str = include_str!("../../tests/cases/intersect.csv");
const TOLERANCE: f64 = 1e-9;

#[test]
fn shared_cases() {
    let mut failures = Vec::new();
    for line in CASES
        .lines()
        .filter(|l| !l.is_empty() && !l.starts_with('#'))
    {
        let fields: Vec<&str> = line.split(',').collect();
        let number = |i: usize| fields[i].parse::<f64>().expect(line);
        let point = |i: usize| Point {
            x: number(i),
            y: number(i + 1),
        };

        let hit = intersect(point(1), point(3), point(5), point(7));
        let matches = match (hit, fields[9]) {
            (None, "none") => true,
            (Some(_), "none") | (None, _) => false,
            (Some(hit), _) => {
                (hit.x - number(9)).abs() <= TOLERANCE && (hit.y - number(10)).abs() <= TOLERANCE
            }
        };
        if !matches {
            failures.push(format!("{}: got {hit:?}", fields[0]));
        }
    }
    assert!(failures.is_empty(), "{failures:#?}");
}
