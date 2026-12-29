//! The room comes apart. Given where every wall block rests, work out where
//! each one is when the room is `p` of the way open (0 = a wall, 1 = gone) and
//! write a ready-made matrix per block that the graphics card can use as is.
#![no_std]

const MAX: usize = 1200;

#[repr(C, align(16))]
struct Floats<const N: usize>([f32; N]);
static mut REST: Floats<{ MAX * 3 }> = Floats([0.0; MAX * 3]);
static mut OUT: Floats<{ MAX * 16 }> = Floats([0.0; MAX * 16]);

#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! { core::arch::wasm32::unreachable() }

/// sin and cos without a maths library: good to about 0.001, plenty for tumbling cubes.
fn sin(x: f32) -> f32 {
    let turns = x * 0.159_154_94;
    let f = turns - floor(turns + 0.5);
    let y = f * (8.0 - 16.0 * if f < 0.0 { -f } else { f });
    0.225 * (y * if y < 0.0 { -y } else { y } - y) + y
}
fn cos(x: f32) -> f32 { sin(x + 1.570_796_3) }
fn floor(x: f32) -> f32 { let i = x as i32 as f32; if i > x { i - 1.0 } else { i } }
fn seed(i: usize, k: f32) -> f32 { let n = i as f32 * 0.618_034 + k * 0.371; n - floor(n) }

#[no_mangle]
pub extern "C" fn rest() -> *mut f32 { core::ptr::addr_of_mut!(REST) as *mut f32 }
#[no_mangle]
pub extern "C" fn out() -> *const f32 { core::ptr::addr_of!(OUT) as *const f32 }

/// `cx, cy`: where the break starts. `t`: seconds, so loose blocks keep drifting.
#[no_mangle]
pub extern "C" fn scatter(n: usize, p: f32, cx: f32, cy: f32, t: f32) {
    // One thread and no callbacks: nothing else touches these while we run.
    let (rest, out) = unsafe { (&(*core::ptr::addr_of!(REST)).0, &mut (*core::ptr::addr_of_mut!(OUT)).0) };
    for i in 0..n.min(MAX) {
        let (x, y, z) = (rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]);
        let (a, b, c) = (seed(i, 1.0), seed(i, 2.0), seed(i, 3.0));
        let (dx, dy) = (x - cx, y - cy);
        let far = (dx * dx + dy * dy) * 0.000_035;
        // blocks near the break let go first
        let mut q = p * 1.75 - if far > 0.55 { 0.55 } else { far } - a * 0.2;
        q = if q < 0.0 { 0.0 } else if q > 1.0 { 1.0 } else { q };
        let e = q * q * (3.0 - 2.0 * q);
        let turn = e * (2.0 + b * 5.0);
        let drift = e * 2.0;
        let (s1, c1) = (sin(turn), cos(turn));
        let (s2, c2) = (sin(turn * (0.4 + c)), cos(turn * (0.4 + c)));
        let k = 1.0 - e * (0.45 + 0.35 * c);
        let m = &mut out[i * 16..i * 16 + 16];
        m[0] = c1 * k; m[1] = s1 * s2 * k; m[2] = -s1 * c2 * k; m[3] = 0.0;
        m[4] = 0.0; m[5] = c2 * k; m[6] = s2 * k; m[7] = 0.0;
        m[8] = s1 * k; m[9] = -c1 * s2 * k; m[10] = c1 * c2 * k; m[11] = 0.0;
        m[12] = x + dx * e * (0.7 + a * 1.3) + sin(t * 0.3 + a * 6.0) * drift;
        m[13] = y + dy * e * (0.5 + b) + e * (30.0 + c * 60.0) + sin(t * 0.4 + b * 6.0) * drift;
        m[14] = z - e * (60.0 + c * 190.0);
        m[15] = 1.0;
    }
}

/// The vault is sampled, never accumulated. Reversing scroll retraces the
/// same path. Delay forward travel until the character has cleared the desk.
static mut FLIGHT: [f32; 3] = [0.0; 3];

#[no_mangle]
pub extern "C" fn vault(phase: f32) -> *const f32 {
    let p = phase.clamp(0.0, 1.0);
    let t = ((p - 0.09) / 0.82).clamp(0.0, 1.0);
    let travel = t * t * (3.0 - 2.0 * t);
    let arc = 4.0 * p * (1.0 - p);
    let height = 36.0 * arc + travel * 0.5;
    let pitch = arc * (p - 0.5) * 0.56;
    // Same single-threaded calling convention as scatter. Read before next call.
    unsafe { FLIGHT = [travel, height, pitch]; }
    core::ptr::addr_of!(FLIGHT).cast()
}
