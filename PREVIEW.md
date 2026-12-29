# Night desk · preview journal

Preview only, branch `preview/awwwards-night-v2`. Base and original preview `c582d04957b55ade5b3cf91f2565aab41137aaf6`. The original homepage and the production response both hashed to `314f5d7f630f81ea55e7853a4ee8bc767fca50d796a4fe006c384d3470d56a0d` (SHA-256). No promotion, alias, database or messaging changes.

## Direction

- Product — Rishav’s first-person software portfolio, with real work visitors can inspect.
- Character — a builder working late, a curious butterfly and a helpful desk robot.
- World — indigo night, pools of warm light, a red desk and tactile keys.
- Moments — walk to the monitor, try a project, vault the desk and open the skyline.
- Signature — the work on the screen changes what happens in the room.

Unslop (86c7e48) informed restrained secondary controls, measured spacing and a single focal object. Impeccable (5b8a57f) informed the distinction between exploring the room, reading the studies and operating demos. Keep the dimensional keys, the custom display type and the animated room even where generic advice would simplify them. The project artwork and lettering carry the identity. Keep decorative motion out of the reading column.

## Audit and priorities

- [x] Inventory. Home, Atelier, archive, six interactive and 28 written studies. Thirty paired ten-second H.264 films, 1440×810 and 832×468. Public project URL checks returned 28 pages with expected titles. That verifies reachability only. Preserve private boundaries.
- [x] Capture baseline. At 1280×720 the desk spans 22.1 screens and Atelier 21.9. The latter repeats a similar shot 19 times and deliberately stops scrolling. The six interactive studies form a closed loop. The transition can cover the whole view. Preserve the character silhouettes, desk lighting, readable mobile separation, film posters and tactile keys.
- [x] Prioritize deep work on verified domains, preserve featured order, join all 34 studies, expand hands-on examples.
- [x] Improve performance and direction of the room, characters, studio, contact and navigation. Extend native motion with equivalent JS behavior.
- [x] Verify mobile layouts, keyboard flows, metadata, fallbacks, performance and final motion on the preview build. Review results separately for craft and usability.

Moonscape is a personal-use demo. Confirm commercial web and submission rights for it and Ambon before release. Keep the existing Supreme and Desk Figures (Bodoni Moda subset, OFL) assets. No purchases or typeface replacements.

## Implementation checkpoint

The six desk features retain the brief’s sequence. Atelier now highlights seven custom-domain sites. The archive leads with eleven own-domain sites, then previews, tools and showcases. Pheonix and the proposed temple retain their old paths as interactive studies. Every project shares the same previous and next order. The other 26 written pages retain their artwork, with process diagrams for five workflows and project-specific conclusions. The two upgraded studies also retain their souvenirs.

The desk now includes an interruptible first visit, a film dialog, shorter transitions, a reversible Rust vault, Blood-assisted model controls and a motion example. Atelier keeps its intentional stumble and recovery. Compact career rows expand for details. Both contact forms have direct alternatives and describe the draft honestly. No messages were sent.

Run `node scripts/night-work/build.mjs` to regenerate pages and the machine-readable index, then `node scripts/night-work/check.mjs`. The latter verified navigation and metadata plus 1,001 reference samples of vault and spring behavior. The existing compiled Blood spring is shared by more consumers. Rust was rebuilt. Local preview build passed. Lint had two existing stylesheet warnings. First automated desktop and mobile pass covered 37 routes with no flagged axe violations. This is partial coverage. Check the final verification notes for outstanding device and performance work.

## Final verification

- [x] Mobile and desktop captures for all 37 routes. The first full animated pass preceded the last refinements. A separate reduced-motion, WebGL-disabled pass covers the fallback. The desk and Atelier were checked at 22 viewport sizes each. The new cases have both mobile and desktop compositions.
- [x] Validate the film player, return link, menu, chat with a mock response, draft with an intercepted handoff, eight demos and JS-only motion. Cold-load and JavaScript-disabled smoke checks. Check the keyboard skip link, Escape and focus return. Confirm the intentional Atelier stop and release by screen recording.
- [x] Review titles, production canonicals, Open Graph, structured data, sitemap and link targets. 37 sitemap entries, 103 same-site fragment references. The Vercel Insights script is platform-provided and unavailable locally. No external service operation or message delivery is implied.
- [x] Recheck narrow layouts. Fixed the Assamese text overflow in the temple study, the motion demo anchor, unavailable WebGL probe and the pause icon. The setting follows the reader into written studies.
- [x] Review performances. At 1280×720, the full home document is 16.07 viewport heights and the studio 11.67. At 390×844 they are 16.41 and 11.97. At 320×568 the desk needs 19.37 to keep the text readable. Actual scroll distance is one viewport less.
- [ ] Physical devices, screen readers, hardware accelerated benchmarks, repeated-navigation memory profiling, commercial type clearance and downstream private services remain unverified.

### Local results

Three short Chromium SwiftShader runs per profile, medians of per-run statistics. Median frame time changed from 150 to 125 ms on mobile and 267 to 200 ms on desktop. Mobile p95 worsened from 350 to 400 ms. Desktop p95 fell from 583 to 467 ms. The 60 FPS target was missed on this renderer. Lighthouse performance changed from 37 to 38 on mobile and 51 to 53 on desktop. Mobile LCP was 6.33 s and desktop 1.72 s in the last simulated runs. Blocking and long tasks are substantial. These are lab results only.

### Creative review

The [Awwwards weights](https://www.awwwards.com/about-evaluation/) give my internal review 7.3/10 from design 8, usability 6, creativity 8 and content 7. Independently, the strongest visual moments are the monitor entry, the vault and the group reaction. The weakest are repeated gallery staging and the lag between scroll and footage on software graphics. Preserve the stumble pause. Prioritize slow-frame responsiveness and hardware testing before any release decision.

## Second pass, 29 December 2026

Every featured project now has its own shot (`direction.js`), its own object built from the same 359 desk blocks
(`pile.js`) and its own change of picture (`glass.js`). The Atelier crew acts out a scene about each site
(`scenes.js`). On a phone the team is introduced one person at a time.

Measured on a Ryzen 5 3400G (Vega 11, Direct3D 11) in headless Chrome at 1920 by 1080 with `?full`, scrolling each
page once at a constant speed with a fresh browser profile. The baseline is commit b041466 on the same day.

| Page | Before | After |
| --- | --- | --- |
| Home, frames a second | 40.5 | 74.5 to 81.4 (three runs) |
| Home, 95th percentile frame | 120 ms | 20 ms |
| Atelier, frames a second | 45.1 | 84.2 to 91.4 (two runs) |
| Atelier, 95th percentile frame | 50 ms | 10 to 20 ms |

What made the difference: screen changes used to repaint a full HD canvas and upload it on every frame, and are now
a shader; and everything is drawn once behind the loading screen so nothing compiles while scrolling. One pause of
about 300 ms is left near the first scroll on a first visit. It is Chrome preparing its own text drawing; with a
warm profile the longest frame on the home page was 20 ms. No physical phone was tested, only emulated sizes.
