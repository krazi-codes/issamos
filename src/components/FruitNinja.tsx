import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { advanceFruit, HEIGHT, newFruitGame, sliceFruit, WIDTH, type Point } from "@/lib/fruit-game";

export function FruitNinja() {
  const game = useRef(newFruitGame());
  const [view, setView] = useState(game.current);
  const arena = useRef<HTMLDivElement>(null);
  const blade = useRef<Point | null>(null);
  const [trail, setTrail] = useState<{ a: Point; b: Point } | null>(null);
  const cursor = useRef<Point>({ x: 300, y: 200 });

  useEffect(() => {
    let frame = 0, last = performance.now();
    const animate = (now: number) => {
      game.current = advanceFruit(game.current, (now - last) / 1000);
      last = now;
      setView(game.current);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    const onHidden = () => {
      if (document.hidden && game.current.status === "playing") game.current = { ...game.current, status: "paused" };
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", onHidden); };
  }, []);

  function start() {
    game.current = { ...newFruitGame(), status: "playing" };
    blade.current = null;
    setTrail(null);
    setView(game.current);
    arena.current?.focus();
  }
  function cut(a: Point, b: Point) {
    game.current = sliceFruit(game.current, a, b);
    setView(game.current);
    setTrail({ a, b });
  }
  function point(e: React.PointerEvent<HTMLDivElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * WIDTH, y: (e.clientY - r.top) / r.height * HEIGHT };
  }
  function togglePause() {
    game.current = { ...game.current, status: game.current.status === "paused" ? "playing" : "paused" };
    blade.current = null;
    setTrail(null);
    setView(game.current);
  }
  return (
    <div className="fruit-arcade mt-10 grid items-center gap-10 lg:grid-cols-[0.8fr_1.4fr]">
      <div className="min-w-0">
        <h3 className="text-2xl font-semibold">8-bit Fruit Ninja</h3>
        <p className="mt-3 text-muted-foreground">Slice flying pixel fruit, dodge the bombs, and keep your streak alive.</p>
        <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
          <li>Drag your mouse or swipe your finger to slice.</li>
          <li>Each fruit earns 10 points. You have three lives.</li>
          <li>Miss a fruit or slice a bomb: lose one life.</li>
          <li>Keyboard: arrow keys move the blade, Space slices.</li>
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-5 font-mono text-sm">
          <span role="status" aria-label="Fruit score">Points: <strong className="text-signal">{view.score}</strong></span>
          <span role="status" aria-label="Lives remaining">Lives: {3 - view.misses} / 3 <span className="text-signal" aria-hidden="true">{"♥".repeat(3 - view.misses)}{"♡".repeat(view.misses)}</span></span>
          {view.status === "playing" || view.status === "paused" ? <Button variant="outline" onClick={togglePause}>{view.status === "paused" ? <Play /> : <Pause />}{view.status === "paused" ? "Resume game" : "Pause game"}</Button> : null}
        </div>
      </div>
      <div className="fruit-arena relative aspect-[3/2] w-full overflow-hidden rounded-2xl border" ref={arena} role="application" aria-label="8-bit Fruit Ninja game" tabIndex={0}
        onPointerDown={e => { if (game.current.status !== "playing") return; e.currentTarget.setPointerCapture(e.pointerId); blade.current = point(e); cut(blade.current, blade.current); }}
        onPointerMove={e => { if (!blade.current || game.current.status !== "playing") return; const b = point(e); cut(blade.current, b); blade.current = b; }}
        onPointerUp={() => { blade.current = null; setTrail(null); }}
        onPointerCancel={() => { blade.current = null; setTrail(null); }}
        onKeyDown={e => {
          const shifts: Record<string, Point> = { ArrowLeft: { x: -20, y: 0 }, ArrowRight: { x: 20, y: 0 }, ArrowUp: { x: 0, y: -20 }, ArrowDown: { x: 0, y: 20 } };
          const shift = shifts[e.key];
          if (shift) { e.preventDefault(); cursor.current = { x: Math.max(0, Math.min(WIDTH, cursor.current.x + shift.x)), y: Math.max(0, Math.min(HEIGHT, cursor.current.y + shift.y)) }; setTrail({ a: cursor.current, b: cursor.current }); }
          if (e.key === " ") { e.preventDefault(); if (game.current.status === "ready" || game.current.status === "over") start(); else cut({ x: cursor.current.x - 35, y: cursor.current.y }, { x: cursor.current.x + 35, y: cursor.current.y }); }
        }}>
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 fruit-hud flex justify-between gap-3 px-4 py-2 font-mono text-xs" aria-hidden="true"><span>POINTS {view.score}</span><span>{"♥".repeat(3 - view.misses)}{"♡".repeat(view.misses)} · {3 - view.misses}/3</span></div>
        {view.items.map(f => <div key={f.id} data-testid="flying-fruit" data-kind={f.kind} className={`pixel-fruit pixel-fruit-${f.kind}`} style={{ left: `${f.x / WIDTH * 100}%`, top: `${f.y / HEIGHT * 100}%` }} aria-hidden="true"><span /></div>)}
        {trail ? <svg className="pointer-events-none absolute inset-0 h-full w-full text-[var(--scene-paper)]" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true"><line x1={trail.a.x} y1={trail.a.y} x2={trail.b.x} y2={trail.b.y} stroke="currentColor" strokeWidth="5" /><path d={`M${trail.b.x - 6} ${trail.b.y}h12 M${trail.b.x} ${trail.b.y - 6}v12`} stroke="currentColor" strokeWidth="2" /></svg> : null}
        {view.status !== "playing" ? <div className="fruit-overlay absolute inset-0 grid place-items-center p-6 text-center"><div className="max-w-sm">
          <h4 className="text-2xl font-semibold">{view.status === "over" ? "Round complete" : view.status === "paused" ? "Blade at rest" : "Ready to slice?"}</h4>
          <p className="mt-3 text-sm">{view.status === "over" ? `${view.reason} Final score: ${view.score}.` : view.status === "paused" ? "Your round is paused." : "Fruit, steel, and a little focus."}</p>
          <Button className="mt-6 rounded-full bg-[var(--scene-paper)] px-6 text-[var(--scene-ink)] hover:bg-[var(--scene-paper)]" onClick={view.status === "paused" ? togglePause : start}>{view.status === "over" ? <RotateCcw /> : <Play />}{view.status === "paused" ? "Continue slicing" : view.status === "over" ? "Play again" : "Start slicing"}</Button>
        </div></div> : null}
      </div>
    </div>
  );
}