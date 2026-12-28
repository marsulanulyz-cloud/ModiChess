import { Chess, type Square, type PieceSymbol, type Color } from 'chess.js';
export type Result = { winner: Color | null; reason: string } | null;

/** Classic rules plus clocks. No UI code here. */
export class ClassicGame {
  chess: Chess;
  clock: Record<Color, number>;
  result: Result = null;
  private last: number | null = null;
  private snapshots: Record<Color, number>[] = [];
  constructor(public minutes = 10, public increment = 0, fen?: string) {
    this.chess = new Chess(fen);
    this.clock = { w: minutes * 60000, b: minutes * 60000 };
  }
  /** Charges elapsed time to the side to move. Clocks start after the first move. */
  tick(now = Date.now()) {
    if (this.result || this.last === null) return;
    const side = this.chess.turn();
    this.clock[side] = Math.max(0, this.clock[side] - (now - this.last));
    this.last = now;
    if (this.clock[side] === 0) {
      const other: Color = side === 'w' ? 'b' : 'w';
      // Simplified: a lone king cannot win on time.
      const lone = this.chess.board().flat().filter(p => p?.color === other).length === 1;
      this.result = { winner: lone ? null : other, reason: 'Time out' };
    }
  }
  targets(from: Square) { return this.chess.moves({ square: from, verbose: true }); }
  move(from: Square, to: Square, promotion?: PieceSymbol, now = Date.now()) {
    this.tick(now);
    if (this.result) return false;
    const m = this.targets(from).find(x => x.to === to && (!x.promotion || x.promotion === promotion));
    if (!m) return false;
    this.snapshots.push({ ...this.clock });
    this.chess.move(m.san);
    this.clock[m.color] += this.increment * 1000;
    this.last = now;
    const c = this.chess;
    if (c.isCheckmate()) this.result = { winner: m.color, reason: 'Checkmate' };
    else if (c.isDraw()) this.result = { winner: null, reason:
      c.isStalemate() ? 'Stalemate' : c.isThreefoldRepetition() ? 'Threefold repetition' :
      c.isInsufficientMaterial() ? 'Insufficient material' : 'Fifty-move rule' };
    return true;
  }
  undo(now = Date.now()) {
    if (!this.chess.undo()) return;
    this.clock = this.snapshots.pop()!;
    this.result = null;
    this.last = this.chess.history().length ? now : null;
  }
  resign() { this.result ??= { winner: this.chess.turn() === 'w' ? 'b' : 'w', reason: 'Resignation' }; }
  agreeDraw() { this.result ??= { winner: null, reason: 'Draw agreed' }; }
}
