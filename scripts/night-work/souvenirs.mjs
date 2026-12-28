// Desk souvenirs. Draw the top and side of each block before its front.
// Coordinates are on a 32-unit square. Later pieces sit closer to the viewer.
const ink = '#191d39', grey = '#515982', milk = '#fff0cc', red = '#ff614c';
const green = '#88d779', gold = '#ffbb50', blue = '#83baff', brown = '#a05c49';

export function souvenir({slug, light: c}) {
  let art = '';
  const box = (x,y,w,h,f,d=1) => {
    const r=x+w, b=y+h;
    art += `<g fill="${f}">`;
    if (d) {
      const lid = `M${x} ${y}h${w}l${d} ${-d}h${-w}Z`;
      const side = `M${r} ${y}l${d} ${-d}v${h}l${-d} ${d}Z`;
      art += `<path d="${lid} ${side}"/><path d="${lid}" fill="white" opacity=".25"/><path d="${side}" fill="#090c26" opacity=".46"/>`;
    }
    art += `<path d="M${x} ${y}h${w}v${h}h${-w}Z"/></g>`;
  };
  const mark = (x,y,w,h,f) => box(x,y,w,h,f,0);
  const dots = (x,y,n,f) => { for(let i=0;i<n;i++) mark(x+2*i,y,1,1,f); };
  const tree = (x,y) => {
    box(x+3,y+9,2,5,brown);
    for(let i=2;i>=0;i--) box(x+2-i,y+i*3,4+i*2,4,i===2?'#327463':i?'#50aa73':green);
  };
  const book = (x,y,w,f) => {
    box(x,y,w,4,f,2); mark(x+2,y+1,w-2,2,milk); mark(x+3,y+2,w-3,1,'#ceac89');
  };
  const sprout = (x,y) => {
    box(x,y,1,8,'#428553');
    box(x-4,y,4,3,green); box(x-5,y-1,3,2,green);
    box(x+1,y-2,4,3,'#64b958'); box(x+3,y-3,3,2,green);
  };
  const flag = (x,y,f) => {box(x,y,1,9,milk);box(x+1,y,7,4,f);mark(x+6,y+3,2,1,ink)};
  const home = () => {
    box(6,15,18,11,milk,3);box(18,8,3,6,brown);
    for(let i=0;i<5;i++) box(4+i*2,14-i*2,22-i*4,2,c,2);
    box(12,19,5,7,brown);mark(15,22,1,1,gold);
    for(const x of [8,19]) {mark(x,18,3,4,ink);mark(x,18,2,3,blue)}
  };
  const note = () => {
    box(6,6,17,21,c,2);box(8,8,13,17,milk);
    for(let i=0;i<3;i++){mark(10,13+i*4,2,2,c);mark(13,13+i*4,6-i,1,grey)}
  };
  const device = () => {
    box(11,24,9,2,grey,2);box(14,19,3,5,grey);
    box(4,8,22,13,c,2);mark(6,10,18,9,ink);
  };
  const lens = (x,y) => {
    box(x,y,9,9,ink);box(x+1,y+1,7,7,grey);
    box(x+2,y+2,5,5,ink);mark(x+3,y+3,2,2,blue);
  };
  switch(slug) {
    case 'agrikul':
      sprout(14,11);box(7,17,16,4,brown,2);box(9,21,12,5,c);mark(10,22,10,1,milk);break;
    case 'arcaven-crm':
      box(5,10,20,13,c,3);box(6,8,9,4,c);
      for(let i=0;i<3;i++){box(7,10+i*3,16,8,[milk,blue,grey][i]);mark(10,12+i*3,5,1,ink)}
      box(4,19,21,8,c,2);mark(11,21,7,3,milk);break;
    case 'assamese-to-english':
      box(14,22,2,4,grey);box(10,26,10,1,c);
      box(8,14,2,6,c);box(20,14,2,6,c);box(9,20,12,2,c);
      box(11,7,8,11,milk,2);
      for(let i=0;i<3;i++) mark(11,9+i*2,5,1,grey);break;
    case 'byrishav':
      device();mark(9,13,2,3,c);mark(11,12,2,1,c);mark(11,16,2,1,c);mark(15,16,5,1,green);
      box(6,25,17,2,milk,2);dots(8,25,7,grey);break;
    case 'clash-bazar':
      for(let i=0;i<4;i++) box(5+i*2,7+i*5,20-i*4,5,c,2);
      box(13,10,4,13,ink);box(9,13,12,4,ink);mark(14,11,1,11,milk);break;
    case 'daily-notes':
      note();for(let x=9;x<22;x+=4)box(x,5,2,5,grey);
      box(22,14,3,10,gold);box(22,12,3,2,red);mark(23,24,1,2,milk);break;
    case 'dr-laaraa-dutta':
      box(10,7,10,6,grey,2);mark(12,9,6,4,ink);
      box(5,12,20,14,c,2);mark(13,14,4,10,milk);mark(10,17,10,4,milk);break;
    case 'ggf-studios':
      box(5,14,20,12,ink,2);box(5,12,20,4,grey);
      for(let i=0;i<5;i++){mark(6+i*4,12,2,4,milk);box(5+i*4,9-i,4,3,grey);mark(6+i*4,9-i,2,3,milk)}
      mark(8,19,14,1,c);mark(8,22,9,1,milk);break;
    case 'gharchi-bhakar':
      for(let j=0;j<4;j++) {
        const y=22-j*3;
        box(5,y,20,4,j%2?gold:brown,2);box(8,y-1,14,2,'#e59a51');
        dots(11,y,5,brown);
      }break;
    case 'gramya-sarvodaya':
      home();tree(20,13);break;
    case 'green-tech-academy':
      book(6,23,18,c);book(5,19,18,blue);box(9,12,12,6,grey);
      box(4,10,21,3,ink,3);box(24,12,1,7,gold);box(23,18,3,3,gold);break;
    case 'infinity-greens':
      sprout(9,14);sprout(21,14);sprout(15,9);
      box(4,20,22,6,c,2);mark(6,22,18,2,'#307656');break;
    case 'invoice-reader':
      box(6,12,18,12,c,3);box(9,6,12,8,milk);
      mark(11,8,8,1,ink);mark(11,10,5,1,grey);mark(8,19,14,3,ink);
      box(10,21,10,6,milk);dots(11,23,4,grey);mark(19,15,3,2,green);break;
    case 'iskul-india':
      box(4,15,22,11,c,2);box(10,12,10,14,milk);
      flag(14,4,red);box(9,11,12,2,red);mark(13,20,4,6,ink);
      for(const x of [6,22]) mark(x,18,2,4,blue);mark(14,15,2,2,grey);break;
    case 'jdu-assam':
      box(6,17,18,9,c,3);box(5,15,20,3,grey,3);
      box(10,7,10,9,milk);mark(12,11,2,2,green);mark(14,12,2,2,green);mark(16,9,2,4,green);break;
    case 'kitab':
      book(5,23,20,brown);book(4,18,20,c);book(6,13,18,green);
      box(17,15,2,6,red);box(10,9,9,2,gold);break;
    case 'lios-lab':
      box(5,15,19,11,c,2);box(24,17,4,7,grey);
      for(const x of [5,15]) {lens(x,6);dots(x+2,12,3,milk)}
      mark(8,18,4,2,red);mark(8,22,12,1,ink);break;
    case 'pheonix':
      box(4,10,22,15,c,2);box(6,13,18,7,milk);
      for(const x of [8,17]){mark(x,15,4,4,ink);mark(x+1,16,2,2,grey)}
      mark(9,22,12,3,grey);dots(12,23,4,ink);break;
    case 'radha-krishna-prem-mandir':
      flag(14,3,red);
      for(let i=0;i<5;i++)box(5+2*i,16-2*i,20-4*i,2,c);
      for(const x of [7,13,20])box(x,18,3,7,milk);
      box(4,25,22,2,brown);break;
    case 'record-book-of-india':
      box(10,23,10,4,brown);box(14,17,2,6,gold);
      box(5,9,20,6,gold);mark(6,10,18,4,ink);
      box(9,7,12,10,c,2);box(11,17,8,2,c);mark(11,9,2,6,milk);break;
    case 'roy-group':
      box(5,12,20,13,grey,2);box(10,9,8,4,ink);mark(20,14,3,2,c);lens(9,14);break;
    case 'sj24-desk':
      note();mark(9,9,11,3,red);box(18,16,8,9,grey);dots(19,18,3,green);mark(20,21,4,1,milk);break;
    case 'spects':
      for(let x=7;x<=15;x+=4)box(x,10,2,16,milk);
      box(6,9,12,2,gold);box(19,11,5,13,c,2);box(21,5,1,6,brown);
      box(15,22,5,5,red);mark(17,22,1,5,milk);break;
    case 'support-chatbot':
      box(14,7,2,5,grey);box(13,5,4,3,red);box(3,16,23,6,c);
      box(5,12,19,13,milk,2);box(7,15,15,8,ink);
      for(const x of [10,17]) mark(x,17,2,3,green);mark(13,21,3,1,c);break;
    case 'truwest-mortgage':
      home();box(18,17,8,10,grey);mark(19,18,6,2,green);
      for(const y of [21,23,25]) dots(19,y,3,milk);break;
    case 'vamshaa':
      for(const [x,y] of [[8,10],[14,5],[20,13]]){
        box(x,y,3,26-y,c);for(let j=y+3;j<26;j+=5)box(x-1,j,5,1,'#397f5a');
        box(x+2,y+1,4,2,green);
      }break;
    case 'whispering-woods':
      tree(4,12);tree(19,12);tree(12,7);box(4,26,23,1,c);break;
    case 'willchris-kennels':
      box(6,10,18,14,gold,2);box(4,10,5,10,brown);box(21,10,5,10,brown);
      for(const x of [10,18]) mark(x,14,2,3,ink);
      box(10,19,10,7,milk);box(13,18,4,3,ink);mark(14,23,3,4,red);break;
    default: throw Error('Missing souvenir for ' + slug);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path fill="#060818" d="M3 28h26v2H3z"/><g transform="translate(0 2) skewY(-6)">${art}</g></svg>\n`;
}
