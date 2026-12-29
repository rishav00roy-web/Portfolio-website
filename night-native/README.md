# The night site

The site: `index.html` (the portfolio), `atelier.html` (the studio), six `case-*.html` pages and `work/`, all plain
files in `public/night`. `next.config.ts` serves them from the root of byrishav.online, and Next.js adds the AI
(`/api/chat`), the sitemap and `llms.txt`. No build step for the pages: edit a file and reload.

| File in `public/night/scripts` | What it does |
| --- | --- |
| `home.js` | Home page director: scroll position in, camera, light and acting out |
| `atelier.js` | Atelier director: walks him along the wall |
| `rishav.js` | The character: his shape, poses and small movements |
| `walker.js` | Lets him wander or follow the mouse |
| `room.js` | His room: furniture, props, lights |
| `gallery.js` | The Atelier wall, screens, sign and balcony |
| `setup.js` | What he works on: desk, mat, keyboard, mouse and the PC |
| `psunk-bot.js`, `psunk.js`, `face.js` | Psunk, the AI: the robot, the chat and the pixel face they share |
| `passage.js` | The tiles that turn over between pages, and the end of the loading screen |
| `captions.js` | The Atelier words that travel with the wall |
| `ruler.js` | Where things are on the page, measured once |
| `direction.js` | How each featured project is filmed: camera, light, what he does, what stands on the desk |
| `pile.js` | The desk blocks that build a different object for every project (Rust, with a JavaScript fallback) |
| `glass.js` | How one picture turns into the next on a screen, drawn by the graphics card: one way per project |
| `scenes.js` | What the four of them act out under each screen in the Atelier |
| `fees.js` | The fee check to try on the SPECTS case study |
| `monitor.js` | The monitor: the picture, the change and the film |
| `frame.js` | Fits the 3D scene between the words on a phone |
| `career.js` | The career line that fills in as you scroll (GSAP) |
| `wall.js` | The wall that breaks apart (Rust, with a JavaScript fallback) |
| `butterfly.js` | The butterfly, sharing the Blood spring in spring.js with the Psunk heads (JavaScript fallback) |
| `town.js` | The city at night |
| `film.js` | The short films on the screens (files in `films/`) |
| `questions.js` | The contact questionnaire that opens WhatsApp |
| `bar.js` | The top bar of keys, the phone menu, and which key is lit |
| `psunk-head.js` | The robot head in the corner, built from CSS blocks |
| `inline-films.js` | Plays the films on the case study pages |
| `social.js` | Keeps the contact icons' cards on the screen (the look is in `styles/social.css`) |
| `stage.js` | Renderer, plus the lighter mode for PCs without a graphics chip |
| `voxel.js`, `page.js`, `util.js` | Cube tools, page behaviour, small helpers |

## Loading, scrolling and motion

- The loading screen is in the page itself (a short script in `<head>`, looks in `styles/psunk.css` and
  `styles/atelier.css`), so it shows before anything has downloaded. When the scene is ready `passage.js` sends
  `desk:open`, and `home.js` or `atelier.js` carries the same picture into the 3D.
- Lenis scrolls every page, phones too. GSAP and ScrollTrigger run the opening and the career line. All of them and
  the 3D share GSAP's ticker, so nothing is a frame behind.

## Common edits

- Add a site to Atelier: copy an `<article class="stop">` in `atelier.html`, add a 1440x810 picture to `img/`,
  and set `data-show` (picture name) and `data-light` (room colour).
- Add a film for a site: put a 1440x810 mp4 in `films/` and a 832x468 copy in `films/small/`, both named like its
  picture. The pictures (`img/`, and 832 wide in `img/small/`) must be the film's first frame, and the film should end
  where it begins, or you will see a jump. When you replace one, raise `EDITION` in `util.js`, `cases.py` and
  `build.mjs` so nobody is shown the old one.
- Sites on their own domain go first, `vercel.app` ones last.
- Change the character: colours are at the top of `rishav.js`.

- Change how a project is filmed: its entry in `direction.js`. Its object is a drawing function in `pile.js`; keep it
  under 640 blocks, and the same order in `PLANS`, `MOTIONS`, `FLIGHTS` and `ORDER`.
- Give a new Atelier screen a scene: an entry in `scenes.js` named like its `data-show`. Without one the group
  stands in its usual line and faces the visitor.
- After changing `pile.js` or the Rust, run `node scripts/night-work/check-pile.mjs`: both versions must agree.

## Before publishing

Run `npm run check`. It checks the types, every page and link, the Rust and Blood sums, the 3D sharpness rule and the
chat limits. GitHub runs the same on every push. It needs no keys.

## Changing the words

- `case-*.html`: edit `night-native/cases.py`, then `node scripts/night-work/build.mjs`
- `work/`: edit `scripts/night-work/cases.mjs`, then `node scripts/night-work/build.mjs`
- What Psunk and search engines know: `src/lib`, then `npx tsx scripts/schema.ts`

## Rebuilding the native parts

```
cd night-native/rust-blocks && cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/blocks.wasm ../../public/night/wasm/

# then raise the ?v= number in public/night/scripts/native.js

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

`scripts/crew.js` walks them in one after another. To add someone: copy `scripts/alim.js`, change the looks, add the
new `create...` to `CREW`, and add their name and role to the `.crew` list in `atelier.html`, in the same order.
All of them share the skeleton in `scripts/person.js`.

`scripts/stumble.js` is the joke: scroll faster than `TOO_FAST` screens a second and someone random trips. The page
comes to rest at the next site and holds there (`scroll.hold` in `scripts/page.js`) while Blip the butterfly tells you
off and the lost one runs back. Links and Escape always let go, and so does an 11 second limit. `REST` is how long
before it can happen again. The lines they say are in that file.

## Case studies

The words are in `cases.py`. Run `node scripts/night-work/build.mjs` to write `case-*.html` again.
`scripts/case.js` runs the page, `scripts/models.js` holds each model, `scripts/demos.js` the working parts (rules copied from
each project's own code, with made-up data). A link with `data-case` on the home page dives into the monitor
first; `scripts/cover.js` carries the picture across to the next page.
