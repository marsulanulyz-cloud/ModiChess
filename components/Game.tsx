'use client';
import { useEffect, useRef, useState } from 'react';
import type { Square, PieceSymbol } from 'chess.js';
import { ClassicGame } from '../lib/game';

const GLYPH: Record<PieceSymbol, string> = { p:'♟\uFE0E', n:'♞', b:'♝', r:'♜', q:'♛', k:'♚' };
const NAME = { w: 'White', b: 'Black' };
const CONTROLS: [number, number][] = [[1,0],[3,2],[10,0],[30,20]];
const time = (ms: number) => `${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`;

export default function Game() {
  const game = useRef(new ClassicGame());
  const [, setN] = useState(0);
  const [from, setFrom] = useState<Square | null>(null);
  const [promo, setPromo] = useState<[Square, Square] | null>(null);
  const [flip, setFlip] = useState(false);
  const [control, setControl] = useState(2);
  const g = game.current, c = g.chess;
  const render = () => setN(n => n + 1);
  const refresh = () => { setFrom(null); setPromo(null); render(); };
  useEffect(() => { const id = setInterval(() => { game.current.tick(); render(); }, 250); return () => clearInterval(id); }, []);

  const restart = (i: number) => { setControl(i); game.current = new ClassicGame(...CONTROLS[i]); refresh(); };
  const attempt = (a: Square, b: Square) => {
    if (g.result) return;
    if (g.targets(a).find(x => x.to === b)?.promotion) setPromo([a, b]);
    else if (g.move(a, b)) refresh();
  };
  const click = (s: Square) => {
    if (promo || g.result) return;
    if (from && g.targets(from).some(m => m.to === s)) return attempt(from, s);
    setFrom(c.get(s)?.color === c.turn() && s !== from ? s : null);
  };

  const files = [...'abcdefgh'], ranks = [8,7,6,5,4,3,2,1];
  if (flip) { files.reverse(); ranks.reverse(); }
  const targets: string[] = from ? g.targets(from).map(m => m.to) : [];
  const history = c.history();
  const last = c.history({ verbose: true }).at(-1);
  const player = (side: 'w'|'b') => (
    <div className={`player ${!g.result && c.turn() === side ? 'active' : ''}`}>
      <span>{NAME[side]}</span><time>{time(g.clock[side])}</time>
    </div>
  );

  return (
    <main>
      <header><h1>ModiChess</h1><p>Classic chess for two players on one device</p></header>
      <section className="table">
        {player(flip ? 'w' : 'b')}
        <div className="board">
          {ranks.map((r, y) => files.map((f, x) => {
            const s = `${f}${r}` as Square, p = c.get(s);
            const cls = [(f.charCodeAt(0) + r) % 2 ? 'light' : 'dark',
              (last?.from === s || last?.to === s) && 'last', from === s && 'sel',
              targets.includes(s) && (p ? 'take' : 'dot'),
              c.inCheck() && p?.type === 'k' && p.color === c.turn() && 'check'].filter(Boolean).join(' ');
            return (
              <button key={s} className={cls} aria-label={`${s} ${p ? NAME[p.color] + ' ' + p.type : 'empty'}`}
                onClick={() => click(s)} onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); attempt(e.dataTransfer.getData('text') as Square, s); }}>
                {p && <span className={p.color} draggable={!g.result && p.color === c.turn()}
                  onDragStart={e => { e.dataTransfer.setData('text', s); setFrom(s); }}>{GLYPH[p.type]}</span>}
                {x === 0 && <i className="rank">{r}</i>}{y === 7 && <i className="file">{f}</i>}
              </button>
            );
          }))}
          {promo && <div className="overlay">
            <p>Promote to</p>
            {(['q','r','b','n'] as const).map(k => <button key={k} aria-label={k} onClick={() => { g.move(...promo, k); refresh(); }}>{GLYPH[k]}</button>)}
          </div>}
        </div>
        {player(flip ? 'b' : 'w')}
      </section>
      <aside>
        <p className="status" role="status">{g.result
          ? `${g.result.winner ? NAME[g.result.winner] + ' wins' : 'Draw'}: ${g.result.reason.toLowerCase()}`
          : `${NAME[c.turn()]} to move${c.inCheck() ? ', in check' : ''}`}</p>
        <label>Time control (starts a new game)
          <select value={control} onChange={e => restart(+e.target.value)}>
            {CONTROLS.map(([m, i], k) => <option key={k} value={k}>{m} min{i ? ` + ${i} s` : ''}</option>)}
          </select></label>
        <div className="actions">
          <button onClick={() => restart(control)}>New game</button>
          <button onClick={() => { g.undo(); refresh(); }} disabled={!history.length}>Undo</button>
          <button onClick={() => setFlip(!flip)}>Flip board</button>
          <button onClick={() => { g.agreeDraw(); refresh(); }} disabled={!!g.result}>Agree draw</button>
          <button onClick={() => { g.resign(); refresh(); }} disabled={!!g.result}>Resign</button>
        </div>
        <ol>{history.map((m, i) => i % 2 ? null : <li key={i}><span>{m}</span><span>{history[i+1]}</span></li>)}</ol>
      </aside>
    </main>
  );
}
