# ModiChess
    npm install
    npm test
    npm run dev   # http://localhost:3000

## Working now
Local two-player classic chess: legal moves (chess.js), mate and draw rules, promotion, clocks, undo, history, click or drag.

## Layout
`lib/` rules (no UI), `components/` UI, `app/` routes, `tests/` rule tests.

## Plan
1. Rest of foundation: dashboard, navigation, Tailwind, Postgres + Prisma, authentication
2. Bots and analysis: Stockfish in a web worker
3. Variant engine in `lib/variants/` (PieceDefinition, VariantDefinition), separate from classic rules
4. Server-authoritative multiplayer (Socket.IO, Redis)
5. Lessons, puzzles, career, ratings, tournaments, social, admin, polish

## Pending design decisions (ModiChess)
New pieces, movement and capture, start position, board size, victory conditions, promotion, castling.
