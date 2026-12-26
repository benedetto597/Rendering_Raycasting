use raycast::{cast_rays, correct_fisheye};

// Same cases and tolerance as tests/raycast.test.js.
const FISHEYE: &str = include_str!("../../tests/cases/fisheye.csv");
const NEAREST: &str = include_str!("../../tests/cases/nearest.csv");
const TOLERANCE: f64 = 1e-9;

fn cases(csv: &str) -> impl Iterator<Item = Vec<&str>> {
    csv.lines()
        .filter(|l| !l.is_empty() && !l.starts_with('#'))
        .map(|l| l.split(',').collect())
}

fn number(text: &str) -> f64 {
    // Rust's parser already understands "inf".
    text.parse().expect(text)
}

#[track_caller] // a failed assert reports the caller's line, not this one
fn assert_close(actual: f64, expected: f64, label: &str) {
    let matches = actual == expected || (actual - expected).abs() <= TOLERANCE;
    assert!(matches, "{label}: {actual} != {expected}");
}

#[test]
fn fisheye_cases() {
    for fields in cases(FISHEYE) {
        let ray = number(fields[2]).to_radians();
        let heading = number(fields[3]).to_radians();
        let actual = correct_fisheye(number(fields[1]), ray, heading);
        assert_close(actual, number(fields[4]), fields[0]);
    }
}

#[test]
fn nearest_wall_cases() {
    for fields in cases(NEAREST) {
        let name = fields[0];
        let walls: Vec<f64> = fields[6]
            .split([';', ' '])
            .filter(|w| !w.is_empty())
            .map(number)
            .collect();
        let angles = [number(fields[3]).to_radians()];
        let mut out = [0.0; 3];

        cast_rays(
            &walls,
            &angles,
            (number(fields[1]), number(fields[2])).into(),
            number(fields[4]).to_radians(),
            fields[5] == "1",
            &mut out,
        );

        assert_close(out[0], number(fields[7]), name);
        if fields[8] != "none" {
            assert_close(out[1], number(fields[8]), name);
            assert_close(out[2], number(fields[9]), name);
        }
    }
}
