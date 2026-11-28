import { W, H, cells, newGame, move, rotate, step, drop, ghost, holdPiece, interval, SHAPES } from './src/engine.js';
const COL = { I: '#e8b94a', O: '#d9663b', T: '#a63d6b', S: '#6fa36a', Z: '#c0392b', J: '#4f7ea8', L: '#e08a2e' };
const $ = (id) => document.getElementById(id), C = 30;
const bctx = $('board').getContext('2d');
let g, timer, paused = false;
function block(ctx, x, y, t, a = 1, s = C) {
  ctx.globalAlpha = a; ctx.fillStyle = COL[t]; ctx.fillRect(x * s + 1, y * s + 1, s - 2, s - 2);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x * s + 1, y * s + 1, s - 2, 4); ctx.globalAlpha = 1;
}
function mini(id, type) {
  const c = $(id).getContext('2d'); c.clearRect(0, 0, 100, 70);
  if (type) SHAPES[type].forEach(([x, y]) => block(c, x + (type === 'I' || type === 'O' ? 0 : 0.5), y + 0.2, type, 1, 22));
}
function draw() {
  bctx.clearRect(0, 0, W * C, H * C);
  const st = getComputedStyle(document.body).getPropertyValue('--line'); bctx.strokeStyle = st; bctx.lineWidth = 1;
  for (let i = 1; i < W; i++) { bctx.beginPath(); bctx.moveTo(i * C + .5, 0); bctx.lineTo(i * C + .5, H * C); bctx.stroke(); }
  for (let j = 1; j < H; j++) { bctx.beginPath(); bctx.moveTo(0, j * C + .5); bctx.lineTo(W * C, j * C + .5); bctx.stroke(); }
  g.board.forEach((row, y) => row.forEach((t, x) => t && block(bctx, x, y, t)));
  if (!g.over) { cells(ghost(g)).forEach(([x, y]) => block(bctx, x, y, g.piece.type, 0.22)); cells(g.piece).forEach(([x, y]) => block(bctx, x, y, g.piece.type)); }
  $('score').textContent = g.score; $('lines').textContent = g.lines; $('level').textContent = g.level;
  mini('next', g.queue[0]); mini('hold', g.hold);
  if (g.over) { bctx.fillStyle = 'rgba(30,5,12,.7)'; bctx.fillRect(0, 240, W * C, 110); bctx.fillStyle = '#e8b94a'; bctx.font = '700 30px Chakra Petch'; bctx.textAlign = 'center'; bctx.fillText('GAME OVER', 150, 300); }
}
function loop() { clearTimeout(timer); timer = setTimeout(() => { if (!paused) { step(g); draw(); } loop(); }, interval(g.level)); }
function start(seed = Date.now()) { g = newGame(seed); paused = false; draw(); loop(); }
const keys = { ArrowLeft: () => move(g, -1), ArrowRight: () => move(g, 1), ArrowUp: () => rotate(g), ArrowDown: () => step(g), ' ': () => drop(g), c: () => holdPiece(g), C: () => holdPiece(g) };
document.onkeydown = (e) => { if (e.key === 'p') paused = !paused; else if (keys[e.key] && !paused) { e.preventDefault(); keys[e.key](); } draw(); };
$('restart').onclick = () => start();
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; draw(); };
start(); window.__ready = true;
window.__demo = () => { paused = true; clearTimeout(timer); g = newGame(7); const ty = 'IOTSZJL'; for (let y = 14; y < H; y++) for (let x = 0; x < W; x++) if ((x * 3 + y * 5) % 7 < 5 && x !== (y % 4) + 3) g.board[y][x] = ty[(x + y) % 7]; g.piece.y = 5; g.piece.x = 4; g.piece.rot = 1; g.score = 4200; g.lines = 17; g.level = 2; g.hold = 'T'; draw(); };
