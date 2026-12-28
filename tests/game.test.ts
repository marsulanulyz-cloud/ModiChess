import { describe, it, expect } from 'vitest';
import { ClassicGame } from '../lib/game';
const play = (g: ClassicGame, s: string) => s.split(' ').forEach(m => expect(g.move(m.slice(0,2) as any, m.slice(2) as any)).toBe(true));
const at = (fen: string) => new ClassicGame(5, 0, fen);
describe('ClassicGame', () => {
  it('rejects illegal moves', () => expect(new ClassicGame().move('e2','e5')).toBe(false));
  it('checkmate', () => { const g = new ClassicGame(); play(g,'f2f3 e7e5 g2g4 d8h4'); expect(g.result).toEqual({winner:'b',reason:'Checkmate'}); });
  it('castling', () => { const g = new ClassicGame(); play(g,'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1g1'); expect(g.chess.get('f1')?.type).toBe('r'); });
  it('en passant', () => { const g = new ClassicGame(); play(g,'e2e4 a7a6 e4e5 d7d5 e5d6'); expect(g.chess.get('d5')).toBeUndefined(); });
  it('promotion choice', () => { const g = at('7k/P7/8/8/8/8/8/K7 w - - 0 1'); expect(g.move('a7','a8')).toBe(false); expect(g.move('a7','a8','n')).toBe(true); });
  it('stalemate', () => { const g = at('7k/8/8/6Q1/8/8/8/K7 w - - 0 1'); g.move('g5','g6'); expect(g.result?.reason).toBe('Stalemate'); });
  it('repetition', () => { const g = new ClassicGame(); play(g,'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'); expect(g.result?.reason).toBe('Threefold repetition'); });
  it('time out', () => { const g = new ClassicGame(1); g.move('e2','e4',undefined,0); g.tick(61000); expect(g.result).toEqual({winner:'w',reason:'Time out'}); });
});
