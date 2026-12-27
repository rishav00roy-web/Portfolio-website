/* Scroll too fast and somebody trips, shouts and gets left behind. When you stop, one of the others
   notices, and the lost one comes running back. Who falls and who notices is random. */
import { $, clamp, ease, follow, mix, span, still } from './util.js';

const TOO_FAST = 2.4; // screens of scroll a second
const FALL = 0.8; // how long the tumble stays in view
const SHOUT = 2.6;
const PAUSE = 0.7; // standing still before anyone notices
const ASK = 3;
const RUN = 85;
const REST = 4; // before anyone can trip again
const LYING = 7.4; // half a head, so nobody sinks into the floor

const anyOf = (list) => list[Math.floor(Math.random() * list.length)];

export function createStumble(size, floorZ) {
  const bubble = $('#bubble');
  const words = bubble.firstElementChild;
  const spot = new window.THREE.Vector3();
  let lost = null; // whoever fell
  let last = null;
  let phase = '';
  let since = 0;
  let from = 0;
  let way = 1; // which way everyone was heading
  let speaker = null;
  let quietFor = 0; // how long the page has been still
  let ready = 0;
  let down = 0; // 1 flat on the floor

  const go = (name) => {
    phase = name;
    since = 0;
  };
  const say = (one, text) => {
    speaker = one;
    if (text) words.textContent = text;
    bubble.classList.toggle('on', !!one);
  };

  function trip(group, place, heading) {
    lost = anyOf(group.filter((one) => one !== last));
    last = lost;
    way = heading;
    from = lost.x - place;
    down = 0;
    lost.me.pose = 'fall';
    say(lost, 'Wait for me!');
    go('fall');
  }

  return {
    away: (one) => one === lost,
    /** While they wonder where somebody is, they look around instead of at the screen. */
    get searching() {
      return phase === 'ask' || phase === 'run';
    },
    /** Which way the lost one is. */
    get side() {
      return -way;
    },
    /**
     * `group` is everyone who has arrived, each with an x, a goal and a z. `rate` is the scroll speed in
     * screens a second, minus when going back. `edge` is how far away out of view is, `keep` how far
     * from the middle still counts as in plain sight.
     */
    update({ t, dt, group, rate, place, edge, keep, allowed }) {
      if (still) return;
      since += dt;
      ready -= dt;
      quietFor = Math.abs(rate) < 0.12 ? quietFor + dt : 0;

      if (!lost) {
        if (allowed && ready < 0 && group.length > 1 && Math.abs(rate) > TOO_FAST) trip(group, place, Math.sign(rate));
        if (!lost) return;
      }
      const behind = way > 0 ? 'left' : 'right';
      const before = lost.x;

      if (phase === 'fall') {
        // tumble towards the back of the group, then stay where they land
        lost.x = place + mix(from, -way * keep[behind], ease(clamp(since / FALL)));
        if (since > FALL) go('left');
      } else if (phase === 'left') {
        if (speaker && since > SHOUT - FALL) say(null);
        if (since > SHOUT - FALL && quietFor > PAUSE) {
          say(anyOf(group.filter((one) => one !== lost)), 'Aren’t we missing somebody?');
          go('ask');
        }
      } else if (phase === 'ask') {
        if (Math.abs(rate) > 0.6) {
          say(null); // off again: nobody waits
          go('left');
        } else if (since > ASK - 0.9) {
          const line = place - way * edge[behind];
          if (Math.abs(lost.x - place) > edge[behind]) lost.x = line;
          go('run');
        }
      } else if (phase === 'run') {
        if (speaker && since > 0.9) say(null);
        const gap = lost.goal - lost.x;
        const speed = Math.max(RUN, Math.abs(gap) * 1.5);
        if (down < 0.35)
          lost.x += Math.sign(gap) * Math.min(Math.abs(gap), Math.min(speed, Math.abs(gap) * 5 + 6) * dt);
        if (Math.abs(gap) < 0.7) {
          lost.speed = lost.since = 0;
          lost.me.root.rotation.x = 0;
          say(null);
          lost = null;
          ready = REST;
          go('');
          return;
        }
      }

      /* the body: down in a third of a second with a bounce, up again before running */
      const { me } = lost;
      const running = phase === 'run';
      down = running ? mix(down, 0, follow(9, dt)) : phase === 'fall' ? ease(clamp(since / 0.32)) : 1;
      const bounce =
        phase === 'fall'
          ? Math.sin(span(since, 0, 0.32) * Math.PI) * 9 + Math.sin(span(since, 0.32, 0.6) * Math.PI) * 3
          : 0;
      const gap = lost.goal - lost.x;
      const heading = running ? Math.sign(gap) : way;
      const crossing = running && Math.abs(gap) > 15;
      const moved = running ? Math.abs(lost.x - before) : 0;
      me.walked(moved / size);
      me.pose = running && down < 0.35 ? 'walk' : 'fall';
      lost.yaw = mix(lost.yaw, heading * 1.3, follow(12, dt));
      lost.z = mix(lost.z, crossing ? floorZ - 16 : lost.homeZ, follow(5, dt));
      me.root.position.set(lost.x, down * LYING + bounce, lost.z);
      me.root.rotation.set(down * 1.45, lost.yaw, 0);
      me.update(t, dt);
      me.look(running ? 0 : -way * 0.9, 0.2);
    },
    /** Keeps the bubble over whoever is speaking, or at the edge nearest to them once they are gone. */
    follow(cam, { W, H, tall }) {
      if (!speaker) return;
      const height = speaker === lost ? mix(37, 19, down) : 36;
      spot.set(speaker.x, height, speaker.z).project(cam);
      const at = ((spot.x + 1) / 2) * W;
      const half = words.offsetWidth / 2;
      const x = clamp(at, half + (tall ? 12 : W * 0.36), W - half - 12);
      const y = Math.max(((1 - spot.y) / 2) * H, 70);
      bubble.style.transform = `translate(${x}px, ${y}px)`;
      words.style.setProperty('--tail', `${clamp(at - x + half, 16, half * 2 - 16)}px`);
    },
  };
}
