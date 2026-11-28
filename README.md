# Stackfall

Falling blocks on a 10 by 20 board. Clear rows, score more at higher levels, and hold a piece for later.

![Stackfall](docs/screenshots/board.png)

## Engine
`src/engine.js` has no browser code. Pieces come from a seeded 7-bag, so a seed always gives the same game. Rotation tries small sideways kicks before it gives up. A ghost piece shows where a hard drop lands. Rows score 100, 300, 500 or 800 times the level. The level rises every 10 lines and the fall interval shrinks to a floor of 80 ms.

## Tests
Bag contents and determinism, rotation cycles, walls, locking, hard drop, single and four row clears, level speed, hold rules, blocked spawn and overlap.

## Run
```
npm test
npm start   # http://localhost:8810
```
