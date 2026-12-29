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

/* ---------- the pile on the desk ----------
   One pile of blocks rebuilds itself into an object for each project. Every object ("set") is a list of
   blocks and each block may belong to a moving part. Given two sets and how far the scroll is between
   them, work out where every block is. Nothing is remembered from the last frame, so scrolling back
   retraces the same flight and a jump lands in the right place. */

const PILE: usize = 640;
const SETS: usize = 9;
const PARTS: usize = 14;
/// position 3, size 3, colour 3, glow, part, order (0 leaves first, 1 last)
const FIELDS: usize = 12;

static mut PLAN: Floats<{ SETS * PILE * FIELDS }> = Floats([0.0; SETS * PILE * FIELDS]);
/// Each part's turn and place: three columns, then where it stands.
static mut JOINT: Floats<{ SETS * PARTS * 12 }> = Floats([0.0; SETS * PARTS * 12]);
static mut PLACE: Floats<{ PILE * 16 }> = Floats([0.0; PILE * 16]);
static mut PAINT: Floats<{ PILE * 4 }> = Floats([0.0; PILE * 4]);

#[no_mangle]
pub extern "C" fn pile_plan() -> *mut f32 { core::ptr::addr_of_mut!(PLAN) as *mut f32 }
#[no_mangle]
pub extern "C" fn pile_joints() -> *mut f32 { core::ptr::addr_of_mut!(JOINT) as *mut f32 }
#[no_mangle]
pub extern "C" fn pile_places() -> *const f32 { core::ptr::addr_of!(PLACE) as *const f32 }
#[no_mangle]
pub extern "C" fn pile_paint() -> *const f32 { core::ptr::addr_of!(PAINT) as *const f32 }

fn mix(a: f32, b: f32, t: f32) -> f32 { a + (b - a) * t }

/// `k`: 0 is set `a`, 1 is set `b`. `swirl`, `lift` and `reach` give each change its own flight.
#[no_mangle]
pub extern "C" fn pile_build(n: usize, a: usize, b: usize, k: f32, swirl: f32, lift: f32, reach: f32) {
    if a >= SETS || b >= SETS { return; }
    // One thread and no callbacks: nothing else touches these while we run.
    let (plan, joint, place, paint) = unsafe {
        (
            &(*core::ptr::addr_of!(PLAN)).0,
            &(*core::ptr::addr_of!(JOINT)).0,
            &mut (*core::ptr::addr_of_mut!(PLACE)).0,
            &mut (*core::ptr::addr_of_mut!(PAINT)).0,
        )
    };
    for i in 0..n.min(PILE) {
        let p = &plan[(a * PILE + i) * FIELDS..(a * PILE + i + 1) * FIELDS];
        let q = &plan[(b * PILE + i) * FIELDS..(b * PILE + i + 1) * FIELDS];
        let ja = (a * PARTS + (p[10] as usize).min(PARTS - 1)) * 12;
        let jb = (b * PARTS + (q[10] as usize).min(PARTS - 1)) * 12;
        let (ja, jb) = (&joint[ja..ja + 12], &joint[jb..jb + 12]);
        let (r1, r2, r3) = (seed(i, 1.0), seed(i, 2.0), seed(i, 3.0));

        let wait = q[11] * 0.34 + r1 * 0.12;
        let u = ((k - wait) / 0.54).clamp(0.0, 1.0);
        let e = u * u * (3.0 - 2.0 * u);
        let air = 4.0 * e * (1.0 - e);
        let shut = 1.0 - (1.0 - air) * (1.0 - air);

        let mut at = [0.0f32; 3];
        let mut turn = [0.0f32; 9];
        for c in 0..3 {
            let from = ja[c] * p[0] + ja[3 + c] * p[1] + ja[6 + c] * p[2] + ja[9 + c];
            let to = jb[c] * q[0] + jb[3 + c] * q[1] + jb[6 + c] * q[2] + jb[9 + c];
            at[c] = mix(from, to, e);
            for r in 0..3 {
                // a block in the air turns freely, so it lets go of the part it belonged to
                let free = if r == c { 1.0 } else { 0.0 };
                turn[r * 3 + c] = mix(mix(ja[r * 3 + c], jb[r * 3 + c], e), free, shut);
            }
        }
        // out from the middle, up, and round
        let spread = 1.0 + air * reach * (0.35 + r2);
        let (x, z) = (at[0] * spread, at[2] * spread);
        let (s, c) = (sin(air * swirl * (0.5 + r3)), cos(air * swirl * (0.5 + r3)));
        let y = at[1] + air * lift * (0.35 + r1 * 0.9);

        let spin = air * (1.6 + r2 * 4.0);
        let (s1, c1, s2, c2) = (sin(spin), cos(spin), sin(spin * 0.7), cos(spin * 0.7));
        // turn about y, then x
        let tumble = [c1, 0.0, -s1, s1 * s2, c2, c1 * s2, s1 * c2, -s2, c1 * c2];
        let m = &mut place[i * 16..i * 16 + 16];
        // every block closes up into a small cube to travel, and opens out where it lands
        let here = mix((p[3] > 0.0) as u8 as f32, (q[3] > 0.0) as u8 as f32, e);
        let cube = here * (0.95 + r3 * 0.95);
        for r in 0..3 {
            let size = mix(mix(p[3 + r], q[3 + r], e), cube, shut);
            for cc in 0..3 {
                m[r * 4 + cc] = size
                    * (turn[cc] * tumble[r * 3] + turn[3 + cc] * tumble[r * 3 + 1] + turn[6 + cc] * tumble[r * 3 + 2]);
            }
            m[r * 4 + 3] = 0.0;
        }
        m[12] = x * c + z * s;
        m[13] = y;
        m[14] = z * c - x * s;
        m[15] = 1.0;
        for c in 0..4 { paint[i * 4 + c] = mix(p[6 + c], q[6 + c], e); }
    }
}
