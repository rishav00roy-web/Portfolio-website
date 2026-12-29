/* The team. When the page opens they walk in one after another, stand by Rishav and go where he goes.
   To add someone: build them like geizel.js, add a line to CREW, and add their name to the .crew list
   in atelier.html (same order). */
import { $$, clamp, follow, mix, still, turnTowards } from './util.js';
import { createGeizel } from './geizel.js';
import { createAlim } from './alim.js';
import { createAshutosh } from './ashutosh.js';

const CREW = [createGeizel, createAlim, createAshutosh];

/** Where each one stands, counted from Rishav: one row first, then the gaps behind it. */
const PLACES = [
  { x: 21, z: -2 },
  { x: -20, z: 0 },
  { x: -39, z: -6 },
  { x: 10, z: -15 },
  { x: -30, z: -15 },
];
const BEHIND = -16; // newcomers walk behind the others until they are nearly there
const FIRST = 0.75; // seconds before the first one sets off
const PAUSE = 0.5; // and between one arriving and the next setting off
const STROLL = 30;
const GREETING = 3.2;

export function createCrew(scene, size, floorZ) {
  const tags = $$('.crew li');
  const compact = matchMedia('(max-width: 860px), (max-aspect-ratio: 19/20), (max-height: 480px)');
  const people = CREW.map((create, i) => {
    const me = create();
    me.root.scale.setScalar(size);
    me.root.visible = false;
    me.pose = 'walk';
    me.snap();
    scene.add(me.root);
    const place = PLACES[i];
    return {
      me,
      place,
      side: Math.sign(place.x),
      tag: tags[i],
      x: 0,
      z: floorZ + BEHIND,
      homeZ: floorZ + place.z,
      goal: 0,
      yaw: 0,
      speed: 0,
      state: 'waiting',
      since: 0,
    };
  });
  const spot = new window.THREE.Vector3();
  const centre = { x: 0 }; // where Rishav is
  let clock = 0;
  let nextAt = still ? 0 : FIRST;

  function enter(one) {
    one.state = still ? 'here' : 'entering';
    one.since = still ? -GREETING : 0;
    one.me.root.visible = true;
    nextAt = still ? 0 : Infinity; // until this one has arrived
  }

  function move(one, goal, dt) {
    const gap = goal - one.x;
    const before = one.x;
    if (still) one.x = goal;
    else if (one.state === 'entering') {
      one.x += Math.sign(gap) * Math.min(Math.abs(gap), clamp(Math.abs(gap) * 3, 5, STROLL) * dt);
      if (Math.abs(gap) < 0.6) {
        one.state = 'here';
        one.since = 0;
        nextAt = clock + PAUSE;
      }
    } else one.x = goal - clamp(gap * (1 - follow(5, dt)), -6, 6);
    const moved = one.x - before;
    one.speed = mix(one.speed, moved / Math.max(dt, 0.001), follow(12, dt));
    one.me.walked(Math.abs(moved) / size);
  }

  return {
    people,
    /** Which way Rishav should look to see who is walking in or has just arrived: -1, 1, or 0 for nobody. */
    get arriving() {
      const one = people.find((p) => p.state === 'entering' || (p.state === 'here' && p.since < 1.6));
      return one ? Math.sign(one.x - centre.x) : 0;
    },
    /** The middle of the group, counted from Rishav. */
    get middle() {
      const spots = people.filter((one) => one.state !== 'waiting').map((one) => one.place.x);
      return (Math.min(0, ...spots) + Math.max(0, ...spots)) / 2;
    },
    /**
     * `homeX` is Rishav's spot, `lean` squeezes the group for narrow screens, `edge` gives how far
     * out of view is, to the left and to the right.
     * `facing` is true when they look at the visitor, false when they look at a screen. Whoever has
     * tripped is left to `stumble`.
     */
    update({ t, dt, homeX, lean, edge, facing, hopAt, open, stumble }) {
      if (open) clock += dt;
      centre.x = homeX;
      // Take turns presenting. The other two follow the gesture, then nod
      // at different moments before returning their attention to the film.
      const beat = t % 14;
      const speaker = Math.floor(beat * 3 / 14);
      const phase = beat - speaker * 14 / 3;
      people.forEach((one, i) => {
        const { me, place, side } = one;
        if (one.state === 'waiting') {
          if (!open || clock < nextAt) return;
          enter(one);
          one.x = homeX + (edge.left < edge.right * 1.5 && side < 0 ? -edge.left : edge.right);
        }
        one.since += dt;
        const goal = (one.goal = homeX + place.x * lean);
        if (stumble.away(one)) return;
        const { searching } = stumble;
        if (one.state === 'entering' && (!facing || Math.abs(goal - one.x) > edge.right + 65)) {
          one.state = 'here';
          one.x = goal;
          one.since = 0;
          nextAt = clock + PAUSE;
        }
        move(one, goal, dt);

        const passing = one.state === 'entering' && Math.abs(goal - one.x) > 15;
        one.z = still ? one.homeZ : mix(one.z, passing ? floorZ + BEHIND : one.homeZ, follow(5, dt));

        const going = Math.abs(one.speed) > 4;
        const idle = facing || searching ? 0 : -side * 2.72;
        const turn = going ? Math.sign(one.speed) * 1.35 : idle;
        one.yaw = still ? idle : turnTowards(one.yaw, turn, follow(going ? 11 : 6, dt));
        const greeting = facing && !searching && one.since < GREETING;
        const pointing = !facing && !searching && !still && i === speaker && phase < 1.7;
        me.pose = going ? 'walk' : greeting ? 'wave' : pointing ? 'point' : 'stand';
        const lift = me.hop(t - hopAt - 0.05 * (i + 1), 9);
        me.root.position.set(one.x, lift, one.z);
        me.root.rotation.y = one.yaw;
        // a glance at Rishav on arrival, then at the visitor or up at the screen
        const glance = facing && one.since > GREETING && (t + i * 3.1) % 9 > 7.4;
        if (searching) me.look(stumble.side * (0.35 + 0.65 * Math.sin(t * 2.6 + i * 1.9)), 0.1);
        else if (!still && !facing && !going && speaker !== i) {
          const start = 0.4 + ((i + 3 - speaker) % 3) * 0.23;
          const glanceAt = clamp((phase - start) * 3) * clamp((2.5 - phase) * 2);
          const nod = Math.sin(Math.PI * clamp((phase - start - 0.55) / 0.52));
          me.look(Math.sign(one.x - people[speaker].x) * glanceAt * 0.63, 0.85 - glanceAt * 0.54 - nod * 0.46);
        } else me.look(glance ? -side * 0.8 : 0, facing ? (glance ? 0.32 : 0) : 0.85);
        me.update(t, still ? 1 : dt);
      });
    },
    // Compact screens have a separate roster, with no per-frame label measurements.
    label(t, cam, { W, H }, visible) {
      if (compact.matches) return;
      const here = people.filter((one) => one.state === 'here' && one.me.root.visible && Math.abs(one.x - one.goal) < 2);
      for (const one of people) if (!here.includes(one)) one.tag?.classList.remove('on');
      const across = (x) => ((spot.set(x, 0, floorZ + 6).project(cam).x + 1) / 2) * W;
      const crowded = W < 1700 || across(centre.x + 20) - across(centre.x) < 188;
      const newest = here.at(-1);
      const turn = newest?.since < 5 ? newest : here[Math.floor(t / 5) % here.length];
      for (const one of here) {
        if (!one.tag) continue;
        const shown = visible && (!crowded || one === turn) && across(one.x) > 0 && across(one.x) < W;
        one.tag.classList.toggle('on', shown);
        if (!shown) continue;
        const reach = W - 122 - one.tag.firstElementChild.offsetWidth / 2;
        // alone under the group, a name also keeps clear of the buttons on the left
        const least = crowded ? one.tag.firstElementChild.offsetWidth / 2 + W * 0.5 : 0;
        const x = Math.min(Math.max(across(one.x), least), reach);
        const y = Math.min(((1 - spot.y) / 2) * H, H - 46);
        one.tag.style.transform = `translate(${x}px, ${y}px)`;
      }
    },
  };
}
