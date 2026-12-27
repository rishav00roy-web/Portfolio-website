# The night site

The site: `index.html` (the portfolio), `atelier.html` (the studio), six `case-*.html` pages and `work/`, all plain
files in `public/night`. `next.config.ts` serves them from the root of byrishav.online, and Next.js adds the AI
(`/api/chat`), the sitemap and `llms.txt`. No build step for the pages: edit a file and reload.

| File in `public/night/js` | What it does |
| --- | --- |
| `home.js` | Home page director: scroll position in, camera, light and acting out |
| `atelier.js` | Atelier director: walks him along the wall |
| `rishav.js` | The character: his shape, poses and small movements |
| `walker.js` | Lets him wander or follow the mouse |
| `room.js` | His room: furniture, props, lights |
| `gallery.js` | The Atelier wall, screens, sign and balcony |
| `setup.js` | What he works on: desk, mat, keyboard, mouse and the PC |
| `psunk-bot.js`, `psunk.js`, `face.js` | Psunk, the AI: the robot, the chat and the pixel face they share |
| `passage.js` | The tiles that turn over between pages |
| `captions.js` | The Atelier words that travel with the wall |
| `ruler.js` | Where things are on the page, measured once |
| `monitor.js` | The monitor and its tile flip |
| `wall.js` | The wall that breaks apart (Rust, with a JavaScript fallback) |
| `butterfly.js` | The butterfly (Blood, with a JavaScript fallback) |
| `town.js` | The city at night |
| `film.js` | The short films on the screens (files in `films/`) |
| `questions.js` | The contact questionnaire that opens WhatsApp |
| `social.js` | Keeps the contact icons' cards on the screen (the look is in `css/social.css`) |
| `stage.js` | Renderer, plus the lighter mode for PCs without a graphics chip |
| `voxel.js`, `page.js`, `util.js` | Cube tools, page behaviour, small helpers |

## Common edits

- Add a site to Atelier: copy an `<article class="stop">` in `atelier.html`, add a 1024x576 picture to `img/`,
  and set `data-show` (picture name) and `data-light` (room colour).
- Add a film for a site: put a 960x540 mp4 in `films/` and a 640x360 copy in `films/small/`, both named like its
  picture, and add that name to `FILMED` in `film.js`. The picture in `img/` must be the film's first frame, and the
  film should end where it begins, or you will see a jump.
- Sites on their own domain go first, `vercel.app` ones last.
- Change the character: colours are at the top of `rishav.js`.

## Changing the words

- `case-*.html`: edit `night-native/cases.py`, then `python3 night-native/cases.py public/night`
- `work/`: edit `scripts/night-work/cases.mjs`, then `node scripts/night-work/build.mjs`
- What Psunk and search engines know: `src/lib`, then `npx tsx scripts/schema.ts`

## Rebuilding the native parts

```
cd night-native/rust-blocks && cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/blocks.wasm ../../public/night/wasm/

cd night-native/blood-butterfly
blood build --release --opt z --emit cdylib --target wasm32-unknown-unknown -o ../../public/night/wasm/butterfly.wasm
```

## Fonts

- Portfolio headings use Moonscape (Sohel Studio). `moonscape-demo.woff2` is the **demo, for personal use**.
  Before this goes live on a site that sells services, buy the web licence and replace the file.
- The demo has letters only. `desk-figures.woff2` supplies numbers and punctuation. It is condensed from
  Bodoni Moda (SIL Open Font License) by `desk-figures.py`. Remove it if the full Moonscape covers them.
- Atelier uses Ambon and sets all its own sizes in `atelier.css`. Body text is Supreme on both pages.

## The team on the Atelier page

`js/crew.js` walks them in one after another. To add someone: copy `js/alim.js`, change the looks, add the
new `create...` to `CREW`, and add their name and role to the `.crew` list in `atelier.html`, in the same order.
All of them share the skeleton in `js/person.js`.

`js/stumble.js` is the joke: scroll faster than `TOO_FAST` screens a second and someone random trips. The page
comes to rest at the next site and holds there (`scroll.hold` in `js/page.js`) while Blip the butterfly tells you
off and the lost one runs back. Links and Escape always let go, and so does an 11 second limit. `REST` is how long
before it can happen again. The lines they say are in that file.

## Case studies

The words are in `cases.py`. Run `python3 night-native/cases.py public/night` to write `case-*.html` again.
`js/case.js` runs the page, `js/models.js` holds each model, `js/demos.js` the working parts (rules copied from
each project's own code, with made-up data). A link with `data-case` on the home page dives into the monitor
first; `js/cover.js` carries the picture across to the next page.
