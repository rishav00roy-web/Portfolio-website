//! The silk. A sheet of W x H points, each tied to its four neighbours.
//! Warp threads (up and down) are tighter than weft (side to side), so a tug
//! runs further along the warp. Pulled hard, the cloth keeps a crease that
//! relaxes over a few seconds, the way real silk does.
#![no_std]

const W: usize = 212;
const H: usize = 132;
const N: usize = W * H;

const WEFT: f32 = 0.30; // sideways pull
const WARP: f32 = 0.46; // lengthways pull; WEFT + WARP must stay under 1
const HOLD: f32 = 0.004; // how strongly a crease holds its shape
const DAMP: f32 = 0.984;

#[repr(C, align(16))]
struct Sheet([f32; N]);

static mut HEIGHT: Sheet = Sheet([0.0; N]);
static mut SPEED: Sheet = Sheet([0.0; N]);
static mut CREASE: Sheet = Sheet([0.0; N]);

#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

/// One thread, one caller: JavaScript never re-enters while a call is running.
fn sheets() -> (&'static mut [f32; N], &'static mut [f32; N], &'static mut [f32; N]) {
    unsafe {
        (
            &mut (*core::ptr::addr_of_mut!(HEIGHT)).0,
            &mut (*core::ptr::addr_of_mut!(SPEED)).0,
            &mut (*core::ptr::addr_of_mut!(CREASE)).0,
        )
    }
}

#[no_mangle]
pub extern "C" fn width() -> usize { W }
#[no_mangle]
pub extern "C" fn height() -> usize { H }
/// Where JavaScript finds the finished sheet, to hand straight to the graphics card.
#[no_mangle]
pub extern "C" fn sheet() -> *const f32 { sheets().0.as_ptr() }

/// Press the cloth at (x, y), all in grid units.
#[no_mangle]
pub extern "C" fn push(x: f32, y: f32, force: f32, rx: f32, ry: f32) {
    let (h, _, _) = sheets();
    let x0 = ((x - rx) as i32).max(1) as usize;
    let x1 = ((x + rx) as i32 + 1).clamp(1, W as i32 - 1) as usize;
    let y0 = ((y - ry) as i32).max(1) as usize;
    let y1 = ((y + ry) as i32 + 1).clamp(1, H as i32 - 1) as usize;
    for j in y0..y1 {
        for i in x0..x1 {
            let a = (i as f32 - x) / rx;
            let b = (j as f32 - y) / ry;
            let d = 1.0 - a * a - b * b;
            if d > 0.0 { h[j * W + i] += force * d * d; }
        }
    }
}

/// Move time on by `n` small steps.
#[no_mangle]
pub extern "C" fn step(n: u32) {
    let (h, v, c) = sheets();
    for _ in 0..n {
        for j in 1..H - 1 {
            let k = j * W;
            let up = &h[k - W..k];
            let row = &h[k..k + W];
            let down = &h[k + W..k + 2 * W];
            let speed = &mut v[k..k + W];
            let crease = &c[k..k + W];
            for i in 1..W - 1 {
                let here = row[i];
                let pull = WEFT * (row[i - 1] + row[i + 1] - 2.0 * here)
                    + WARP * (up[i] + down[i] - 2.0 * here)
                    - HOLD * (here - crease[i]);
                speed[i] = (speed[i] + pull) * DAMP;
            }
        }
        for ((h, v), c) in h.iter_mut().zip(v.iter()).zip(c.iter_mut()) {
            *h += *v;
            *c = (*c + (*h - *c) * 0.012) * 0.9975;
        }
    }
}
