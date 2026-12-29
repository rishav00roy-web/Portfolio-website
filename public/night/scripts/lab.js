// A pocket version of the room, using the actual native modules. No WebGL required.
import { blocks } from './native.js';
import { spring } from './spring.js';
import { still } from './util.js';

export async function start(panel) {
  const g = panel.querySelector('canvas').getContext('2d');
  const slider = panel.querySelector('input');
  const note = panel.querySelector('[role=status]');
  const pos = [260,136], speed = [0,0], aim = [0,0];
  const fly = spring(pos,speed,'guide');
  const rest = [];
  for(let y=0;y<10;y++) for(let x=-12;x<=12;x++) rest.push(x*12, y*12-8,0);
  const n = rest.length/3;
  let matrix;
  const rust = await blocks().catch(() => null);
  if (rust) {
    new Float32Array(rust.memory.buffer,rust.rest(),n*3).set(rest);
    matrix = new Float32Array(rust.memory.buffer,rust.out(),n*16);
  }
  let frame, last;
  function paint(now) {
    const p = slider.valueAsNumber / 100;
    aim[0] = 50 + p*540;
    aim[1] = 152-60*Math.sin(Math.PI*p);
    if (still || !last) pos.splice(0,2,...aim);
    else fly(aim, Math.min(0.05, (now-last)/500));
    last = now;
    g.fillStyle = '#0d1022';
    g.fillRect(0,0,640,268);
    rust?.scatter(n,p,0,46,0);
    for(let i=0;i<n;i++) {
      const a = i*16;
      let x,y,size;
      if (matrix) {
        x=matrix[a+12]; y=matrix[a+13]; size= Math.hypot(matrix[a],matrix[a+1],matrix[a+2]);
      } else {
        x=rest[i*3]; y=rest[i*3+1];
        const seed = k => (i*0.618034+k*0.371)%1;
        const q = Math.max(0, Math.min(1, p*1.75-Math.min(0.55,(x*x+(y-46)**2)*0.000035)-seed(1)*0.2));
        const e = q*q*(3-2*q);
        x+= e*(x*(0.7+1.3*seed(1))+2*Math.sin(6*seed(1)));
        y+= e*((y-46)*(0.5+seed(2))+30+60*seed(3)+2*Math.sin(6*seed(2)));
        size=1-e*(0.45+0.35*seed(3));
      }
      g.fillStyle = ['#5050a1','#473e82','#736bbb'][i%3];
      g.fillRect(320+x*2-11*size,222-y*2-11*size,22*size,22*size);
    }
    for (const side of [-1,1]) {
      g.fillStyle='#ff5946';
      g.fillRect(pos[0]+side*4,pos[1]-14,side*18,18);
      g.fillRect(pos[0]+side*4,pos[1]+4,side*11,10);
      g.fillStyle='#fff4d6';
      g.fillRect(pos[0]+side*12,pos[1]-10,side*6,6);
    }
    const label = 'Blocks · '+(rust?'Rust':'JavaScript')+'  /  Blip · '+(document.documentElement.dataset.guide==='blood'?'Blood':'JavaScript');
    if (note.textContent !== label) note.textContent = label;
    if (!still && Math.hypot(aim[0]-pos[0],aim[1]-pos[1],...speed)>.2) frame=requestAnimationFrame(paint);
  }
  slider.oninput=()=>{ cancelAnimationFrame(frame); frame=requestAnimationFrame(paint); };
  addEventListener('desk:guide',slider.oninput,{once:true});
  paint(performance.now());
}
