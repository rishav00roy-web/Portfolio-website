# The night site

Two static pages in `public/night`: `index.html` (the portfolio) and `atelier.html` (the studio showroom).
No build step. Edit a file and reload.

| File in `public/night/js` | What it does |
| --- | --- |
| `home.js` | Home page director: scroll position in, camera, light and acting out |
| `atelier.js` | Atelier director: walks him along the wall |
| `rishav.js` | The character: his shape, poses and small movements |
| `walker.js` | Lets him wander or follow the mouse |
| `room.js` | His room: furniture, props, lights |
| `gallery.js` | The Atelier wall, screens, sign and balcony |
| `monitor.js` | The monitor and its tile flip |
| `wall.js` | The wall that breaks apart (Rust, with a JavaScript fallback) |
| `butterfly.js` | The butterfly (Blood, with a JavaScript fallback) |
| `town.js` | The city at night |
| `stage.js` | Renderer, plus the lighter mode for PCs without a graphics chip |
| `voxel.js`, `page.js`, `util.js` | Cube tools, page behaviour, small helpers |

## Common edits

- Add a site to Atelier: copy an `<article class="stop">` in `atelier.html`, add a 1024x576 picture to `img/`,
  and set `data-show` (picture name) and `data-light` (room colour).
- Change the character: colours are at the top of `rishav.js`.

## Rebuilding the native parts

```
cd night-native/rust-blocks && cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/blocks.wasm ../../public/night/wasm/

cd night-native/blood-butterfly
blood build --release --opt z --emit cdylib --target wasm32-unknown-unknown -o ../../public/night/wasm/butterfly.wasm
```
