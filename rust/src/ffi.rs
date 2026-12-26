//! The boundary with JavaScript. Only numbers cross it: JavaScript writes into
//! buffers inside the module's memory and then calls `cast_rays`. That is why
//! plain exports are enough and there is no wasm-bindgen.

use crate::cast_rays;

/// Reserves room for `len` numbers and returns its address. The buffer is leaked
/// on purpose: it lives as long as the page does.
#[unsafe(no_mangle)] // keep the name `alloc` in the .wasm
pub extern "C" fn alloc(len: usize) -> *mut f64 {
    Box::leak(vec![0.0; len].into_boxed_slice()).as_mut_ptr()
}

/// # Safety
/// `walls`, `angles` and `out` must point to at least `wall_count * 4`,
/// `ray_count` and `ray_count * 3` numbers, and `out` must not overlap the others.
#[unsafe(export_name = "cast_rays")]
pub unsafe extern "C" fn cast_rays_from_js(
    walls: *const f64,
    wall_count: usize,
    angles: *const f64,
    ray_count: usize,
    x: f64,
    y: f64,
    heading: f64,
    correct: u32,
    out: *mut f64,
) {
    // `unsafe`: the compiler cannot check pointers that come from outside Rust.
    let (walls, angles, out) = unsafe {
        (
            std::slice::from_raw_parts(walls, wall_count * 4),
            std::slice::from_raw_parts(angles, ray_count),
            std::slice::from_raw_parts_mut(out, ray_count * 3),
        )
    };
    cast_rays(walls, angles, (x, y).into(), heading, correct != 0, out);
}
