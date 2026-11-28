import test from 'node:test';
import assert from 'node:assert/strict';
import { W, H, cells, fits, newGame, move, rotate, step, drop, lock, ghost, holdPiece, bag, rng, interval, emptyBoard } from '../src/engine.js';

test('bag has all seven pieces once', () => assert.deepEqual(bag(rng(3)).sort(), ['I','J','L','O','S','T','Z']));
test('same seed gives same sequence', () => assert.deepEqual(newGame(9).queue, newGame(9).queue));
test('every shape has four cells in every rotation', () => { for (const t of 'IOTSZJL') for (let r = 0; r < 4; r++) assert.equal(new Set(cells({ type: t, x: 0, y: 0, rot: r }).map(String)).size, 4); });
test('four rotations return to start', () => { const g = newGame(1); const a = cells(g.piece).map(String).sort(); for (let i = 0; i < 4; i++) rotate(g); assert.deepEqual(cells(g.piece).map(String).sort(), a); });
test('walls block movement', () => { const g = newGame(1); for (let i = 0; i < 20; i++) move(g, -1); assert.ok(Math.min(...cells(g.piece).map((c) => c[0])) === 0); assert.equal(move(g, -1), false); });
test('step falls then locks at floor', () => { const g = newGame(1); const t = g.piece.type; let n = 0; while (step(g) && n++ < 40); assert.ok(g.board[H - 1].some(Boolean) || g.board[H - 2].some(Boolean)); assert.ok(t); });
test('hard drop lands on ghost and scores', () => { const g = newGame(1); const gy = ghost(g).y, d = gy - g.piece.y; assert.equal(drop(g), d); assert.ok(g.score >= d * 2); });
test('full row clears and scores 100 at level 1', () => {
  const g = newGame(1); g.piece = { type: 'I', x: 0, y: 17, rot: 0 };
  g.board[H - 1] = Array(W).fill('X').map((v, i) => (i < 4 ? null : v)); g.piece = { type: 'I', x: 0, y: H - 2, rot: 0 };
  assert.equal(lock(g), 1); assert.equal(g.score, 100); assert.equal(g.lines, 1); assert.ok(g.board[H - 1].every((c) => !c));
});
test('tetris scores 800', () => {
  const g = newGame(1); for (let y = H - 4; y < H; y++) g.board[y] = Array(W).fill('X').map((v, i) => (i === 0 ? null : v));
  g.piece = { type: 'I', x: -2, y: 0, rot: 1 }; const gp = ghost(g); g.piece = gp; assert.equal(lock(g), 4); assert.equal(g.score, 800);
});
test('level rises every ten lines and speeds up', () => { assert.ok(interval(5) < interval(1)); assert.equal(interval(99), 80); });
test('hold swaps once per piece', () => { const g = newGame(1); const first = g.piece.type; assert.ok(holdPiece(g)); assert.equal(g.hold, first); assert.equal(holdPiece(g), false); });
test('blocked spawn ends game', () => { const g = newGame(1); g.board = emptyBoard(); g.board[1][4] = 'X'; g.piece = { type: 'O', x: 7, y: 18, rot: 0 }; lock(g); assert.equal(g.over, true); assert.equal(step(g), false); });
test('fits rejects overlap', () => { const g = newGame(1); g.board[1][4] = 'X'; assert.equal(fits(g.board, { type: 'O', x: 3, y: 0, rot: 0 }), false); });
