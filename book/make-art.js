// Draws the parchment, the knotwork and the hand-ruled borders. Run: node make-art.js  → parchment.webp and art.css
const fs = require('fs'), { chromium } = require('playwright'), { execSync } = require('child_process');
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%2C/g, ',').replace(/%22/g, "'")}")`;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
// A line that wobbles like a pen along a ruler. The corners stay put, so the nine slices fit together.
const wobble = (x1, y1, x2, y2, amp) => { const n = 7, p = []; for (let i = 1; i <= n; i++) { const t = i / n, o = i === n ? 0 : rnd() * 2 * amp; p.push([x1 + (x2 - x1) * t + (y1 === y2 ? 0 : o), y1 + (y2 - y1) * t + (y1 === y2 ? o : 0)]); }
  let d = '', a = [x1, y1]; for (const q of p) { const m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2]; d += `Q${a.map(v => v.toFixed(1))} ${m.map(v => v.toFixed(1))}`; a = q; } return d + `L${x2} ${y2}`; };
const box = (at, color, w, amp) => { const a = at, b = 400 - at; return `<path d='M${a} ${a}${wobble(a, a, b, a, amp)}${wobble(b, a, b, b, amp)}${wobble(b, b, a, b, amp)}${wobble(a, b, a, a, amp)}Z' fill='none' stroke='${color}' stroke-width='${w}' stroke-linejoin='round'/>`; };
const frame = (...parts) => uri(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'>${parts.join('')}</svg>`);
const INK = '#2a1c11', BLUE = '#24507a', GOLD = '#b8862a';
const strand = (d, c) => `<path d='${d}' fill='none' stroke='${INK}' stroke-width='8.4'/><path d='${d}' fill='none' stroke='${c}' stroke-width='5.4'/>`;
const knots = `<rect width='30' height='60' fill='#e2cb95'/><path d='M1 0V60M29 0V60' stroke='${INK}' stroke-width='1.6'/>${strand('M9 -2V0C9 15 21 15 21 30C21 45 9 45 9 60V62', BLUE)}${strand('M21 -2V0C21 15 9 15 9 30C9 45 21 45 21 60V62', GOLD)}<clipPath id='c'><rect y='36' width='30' height='18'/></clipPath><g clip-path='url(#c)'>${strand('M21 30C21 45 9 45 9 60', BLUE)}</g>`;
const braid = uri(`<svg xmlns='http://www.w3.org/2000/svg' width='30' height='60'>${knots}</svg>`);
const across = uri(`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='30'><g transform='matrix(0 1 1 0 0 0)'>${knots}</g></svg>`);
const line = uri(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='6' preserveAspectRatio='none'><path d='M1 3.4C40 1.6 90 4.8 150 2.8S260 1.8 299 3.6' fill='none' stroke='#a5301e' stroke-width='2' vector-effect='non-scaling-stroke' stroke-linecap='round'/></svg>`);
fs.writeFileSync(__dirname + '/art.css', `/* made by make-art.js */\n:root{--rule:${frame(box(5, INK, 2, 2.2))};--thin:${frame(box(5, '#8d7450', 1.4, 1.8))};--double:${frame(box(4, '#a5301e', 2, 1.8), box(9, '#a5301e', 1.7, 1.8))};--braid:${braid};--braid2:${across};--stroke:${line}}\n`);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 900 } });
  await p.setContent(`<body style="margin:0"><svg width="900" height="900"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0111 .0167" numOctaves="6" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .1 0 0 0 1.9 -.72"/></filter><rect width="900" height="900" fill="#eddfbf"/><rect width="900" height="900" filter="url(#f)" opacity=".2"/></svg>`);
  await p.screenshot({ path: '/tmp/parchment.png' }); await b.close();
  execSync(`python3 -c "from PIL import Image; Image.open('/tmp/parchment.png').convert('RGB').save('${__dirname}/parchment.webp', quality=72, method=6)"; rm /tmp/parchment.png`);
  console.log(fs.statSync(__dirname + '/parchment.webp').size, fs.statSync(__dirname + '/art.css').size);
})();
