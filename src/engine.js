export const W = 10, H = 20;
export const SHAPES = {
  I: [[0,1],[1,1],[2,1],[3,1]], O: [[1,0],[2,0],[1,1],[2,1]], T: [[1,0],[0,1],[1,1],[2,1]],
  S: [[1,0],[2,0],[0,1],[1,1]], Z: [[0,0],[1,0],[1,1],[2,1]], J: [[0,0],[0,1],[1,1],[2,1]], L: [[2,0],[0,1],[1,1],[2,1]],
};
const SIZE = { I: 4, O: 4, T: 3, S: 3, Z: 3, J: 3, L: 3 };
export function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
export function bag(rand) { const a = Object.keys(SHAPES); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function cells(p) {
  let c = SHAPES[p.type].map(([x, y]) => [x, y]);
  if (p.type === 'O') return c.map(([x, y]) => [x + p.x, y + p.y]);
  const n = SIZE[p.type];
  for (let r = 0; r < p.rot % 4; r++) c = c.map(([x, y]) => [n - 1 - y, x]);
  return c.map(([x, y]) => [x + p.x, y + p.y]);
}
export const emptyBoard = () => Array.from({ length: H }, () => Array(W).fill(null));
export function fits(board, p) { return cells(p).every(([x, y]) => x >= 0 && x < W && y < H && (y < 0 || !board[y][x])); }
export function newGame(seed = 1) {
  const rand = rng(seed); let queue = [...bag(rand), ...bag(rand)];
  const g = { board: emptyBoard(), rand, queue, score: 0, lines: 0, level: 1, over: false, hold: null, held: false };
  spawn(g); return g;
}
export function spawn(g, type) {
  if (g.queue.length < 7) g.queue.push(...bag(g.rand));
  g.piece = { type: type ?? g.queue.shift(), x: 3, y: 0, rot: 0 };
  g.held = false;
  if (!fits(g.board, g.piece)) g.over = true;
}
export function move(g, dx) { const p = { ...g.piece, x: g.piece.x + dx }; if (!g.over && fits(g.board, p)) { g.piece = p; return true; } return false; }
export function rotate(g, dir = 1) {
  if (g.over) return false;
  const rot = (g.piece.rot + dir + 4) % 4;
  for (const k of [0, -1, 1, -2, 2]) { const p = { ...g.piece, rot, x: g.piece.x + k }; if (fits(g.board, p)) { g.piece = p; return true; } }
  return false;
}
export function lock(g) {
  for (const [x, y] of cells(g.piece)) if (y >= 0) g.board[y][x] = g.piece.type;
  const keep = g.board.filter((row) => row.some((c) => !c)), n = H - keep.length;
  g.board = [...Array.from({ length: n }, () => Array(W).fill(null)), ...keep];
  g.lines += n; g.score += [0, 100, 300, 500, 800][n] * g.level; g.level = 1 + Math.floor(g.lines / 10);
  spawn(g); return n;
}
export function step(g) { if (g.over) return false; const p = { ...g.piece, y: g.piece.y + 1 }; if (fits(g.board, p)) { g.piece = p; return true; } lock(g); return false; }
export function ghost(g) { let p = g.piece; while (fits(g.board, { ...p, y: p.y + 1 })) p = { ...p, y: p.y + 1 }; return p; }
export function drop(g) { if (g.over) return 0; const gp = ghost(g), d = gp.y - g.piece.y; g.piece = gp; g.score += d * 2; lock(g); return d; }
export function holdPiece(g) {
  if (g.over || g.held) return false;
  const cur = g.piece.type; const prev = g.hold; g.hold = cur;
  spawn(g, prev ?? undefined); g.held = true; return true;
}
export const interval = (level) => Math.max(80, 800 - (level - 1) * 70);
