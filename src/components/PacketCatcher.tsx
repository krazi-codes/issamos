import { useEffect, useRef, useState } from "react";
import { Gamepad2, Heart, Play, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { onThemeChange } from "@/lib/theme";
import {
  H,
  ITEM_SIZE,
  PADDLE_H,
  PADDLE_W,
  PADDLE_Y,
  W,
  clampPaddle,
  newGame,
  step,
  type GameState,
} from "@/lib/packet-game";

const BEST_KEY = "packet-catcher-best";

export function PacketCatcher() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<GameState>(newGame());
  const keys = useRef({ left: false, right: false });
  const [hud, setHud] = useState({ score: 0, lives: 3, status: "ready" as GameState["status"] });
  const [best, setBest] = useState(0);

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY) ?? 0) || 0);
  }, []);

  function start() {
    game.current = { ...newGame(), status: "playing" };
    setHud({ score: 0, lives: 3, status: "playing" });
    canvasRef.current?.focus();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      const c = (v: string) => css.getPropertyValue(v).trim() || "#D9A441";
      return {
        bg: c("--background"),
        fg: c("--foreground"),
        muted: c("--muted"),
        primary: c("--secondary"),
        danger: c("--destructive"),
      };
    };
    let col = readColors();
    const offTheme = onThemeChange(() => {
      col = readColors();
    });

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const prev = game.current;
      const dir = (keys.current.right ? 1 : 0) - (keys.current.left ? 1 : 0);
      const s = step(prev, dt, dir);
      game.current = s;
      if (s.score !== prev.score || s.lives !== prev.lives || s.status !== prev.status) {
        setHud({ score: s.score, lives: s.lives, status: s.status });
        if (s.status === "over") {
          setBest((b) => {
            const nb = Math.max(b, s.score);
            localStorage.setItem(BEST_KEY, String(nb));
            return nb;
          });
        }
      }
      draw(ctx, s, col);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    canvas.dataset['sceneReady'] = "true";
    return () => {
      cancelAnimationFrame(raf);
      offTheme();
    };
  }, []);

  function pointerMove(clientX: number) {
    const canvas = canvasRef.current;
    if (!canvas || game.current.status !== "playing") return;
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * W - PADDLE_W / 2;
    game.current = { ...game.current, paddleX: clampPaddle(x) };
  }

  function onKey(e: React.KeyboardEvent, down: boolean) {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") keys.current.left = down;
    else if (k === "arrowright" || k === "d") keys.current.right = down;
    else if (down && (k === " " || k === "enter") && game.current.status !== "playing") start();
    else return;
    e.preventDefault();
  }

  return (
    <div className="reveal mt-12 grid items-center gap-8 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <Gamepad2 className="size-6" />
        </span>
        <h3 className="mt-5 font-display text-3xl font-bold">Packet Catcher</h3>
        <p className="mt-3 text-muted-foreground">
          A tiny real-time game, built for fun. Catch the sage data packets with your server, dodge the vermilion bugs, and
          don&apos;t let packets drop — it gets faster the more you catch.
        </p>
        <ul className="mt-5 space-y-1.5 text-sm text-muted-foreground">
          <li>← → or A / D to move, or just move your mouse / finger</li>
          <li>Space to start</li>
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <span>
            Score <strong className="font-display text-lg text-primary">{hud.score}</strong>
          </span>
          <span>
            Best <strong className="font-display text-lg text-secondary">{best}</strong>
          </span>
          <span className="inline-flex items-center gap-1" aria-label={`${hud.lives} lives left`}>
            {Array.from({ length: 3 }, (_, i) => (
              <Heart key={i} className={`size-4 ${i < hud.lives ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
            ))}
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border-tech bg-surface p-2">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          tabIndex={0}
          aria-label="Packet Catcher game"
          onKeyDown={(e) => onKey(e, true)}
          onKeyUp={(e) => onKey(e, false)}
          onMouseMove={(e) => pointerMove(e.clientX)}
          onTouchMove={(e) => { const t = e.touches[0]; if (t) pointerMove(t.clientX); }}
          className="block aspect-[3/2] w-full touch-none rounded-[1.25rem] outline-none"
        />
        {hud.status !== "playing" ? (
          <div className="absolute inset-2 grid place-items-center rounded-[1.25rem] bg-background">
            <div className="text-center">
              {hud.status === "over" ? (
                <>
                  <p className="font-display text-3xl font-bold">Connection lost</p>
                  <p className="mt-1 text-muted-foreground">You caught {hud.score} packets</p>
                </>
              ) : (
                <p className="font-display text-3xl font-bold">Ready to catch?</p>
              )}
              <Button variant="hero" size="sm" className="mt-5 h-10 px-5" onClick={start}>
                {hud.status === "over" ? <RotateCcw /> : <Play />} {hud.status === "over" ? "Play again" : "Start game"}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

type Colors = Record<"bg" | "fg" | "muted" | "primary" | "danger", string>;

function draw(ctx: CanvasRenderingContext2D, s: GameState, col: Colors) {
  ctx.fillStyle = col.bg;
  ctx.fillRect(0, 0, W, H);
  // grid
  ctx.strokeStyle = col.muted;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const it of s.items) {
    if (it.kind === "packet") {
      ctx.fillStyle = col.primary;
      ctx.beginPath();
      ctx.roundRect(it.x, it.y, ITEM_SIZE, ITEM_SIZE, 4);
      ctx.fill();
    } else {
      const cx = it.x + ITEM_SIZE / 2;
      const cy = it.y + ITEM_SIZE / 2;
      ctx.strokeStyle = col.danger;
      ctx.lineWidth = 2;
      for (const dy of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy + dy);
        ctx.lineTo(cx + 10, cy + dy);
        ctx.stroke();
      }
      ctx.fillStyle = col.danger;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = col.primary;
  ctx.beginPath();
  ctx.roundRect(s.paddleX, PADDLE_Y, PADDLE_W, PADDLE_H, 6);
  ctx.fill();

  if (s.flash > 0) {
    ctx.fillStyle = col.danger;
    ctx.globalAlpha = s.flash * 1.2;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}
