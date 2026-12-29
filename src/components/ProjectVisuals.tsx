// Purpose-built diagrams for the featured case studies. They render inside an
// `.ink-scope` panel, so the ordinary colour tokens resolve to the dark palette.

const waveform = (seed: number) =>
  Array.from({ length: 40 }, (_, i) => 18 + Math.round(78 * Math.abs(Math.sin(i * seed) * Math.cos(i * 0.37 + seed))));

const CALLER = waveform(0.9);
const DISPATCHER = waveform(1.3);

function Lane({ who, note, bars, signal }: { who: string; note: string; bars: number[]; signal?: boolean }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3">
        <span className="text-foreground">{who}</span>
        <span className="text-muted-foreground">{note}</span>
      </p>
      <div className="mt-3 flex h-12 items-center gap-[3px]">
        {bars.map((h, i) => (
          <span
            key={i}
            className={`wave-bar flex-1 rounded-full ${signal ? "bg-signal" : "bg-muted-foreground"}`}
            style={{ height: `${h}%`, ["--wave-delay" as string]: `${(i % 7) * 0.09}s` }}
          />
        ))}
      </div>
    </div>
  );
}

function Frame({ title, status, children, foot }: { title: string; status: string; children: React.ReactNode; foot: string }) {
  return (
    <div className="flex aspect-[4/3] flex-col justify-between gap-5 p-6 font-mono text-xs sm:p-8" aria-hidden="true">
      <p className="flex items-center justify-between gap-3 text-muted-foreground">
        <span>{title}</span>
        <span className="inline-flex items-center gap-2 text-signal">
          <span className="size-1.5 rounded-full bg-signal" /> {status}
        </span>
      </p>
      {children}
      <p className="border-t pt-4 text-muted-foreground">{foot}</p>
    </div>
  );
}

export function DubbifyVisual() {
  return (
    <Frame title="dubbify / live call" status="streaming" foot="Twilio → FastAPI WebSockets → ElevenLabs">
      <Lane who="Caller" note="their language" bars={CALLER} />
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="rounded-full border px-3 py-1.5 text-foreground">
          translate + speak <span className="text-signal">&lt;500ms</span>
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <Lane who="Dispatcher" note="English" bars={DISPATCHER} signal />
    </Frame>
  );
}

const CONTEXT = [
  { label: "system", kept: 6, cut: 0 },
  { label: "files", kept: 9, cut: 5 },
  { label: "history", kept: 8, cut: 4 },
  { label: "tools", kept: 5, cut: 3 },
];

export function AutonomyVisual() {
  return (
    <Frame title="autonomy / context window" status="request intercepted" foot="Flagged by a local Gemma model before the prompt is sent">
      <div className="space-y-3.5">
        {CONTEXT.map((row) => (
          <div key={row.label} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3">
            <span className="text-muted-foreground">{row.label}</span>
            <span className="flex flex-wrap gap-1.5">
              {Array.from({ length: row.kept }, (_, i) => (
                <span key={`k${i}`} className="size-4 rounded-[3px] bg-foreground" />
              ))}
              {Array.from({ length: row.cut }, (_, i) => (
                <span key={`c${i}`} className="size-4 rounded-[3px] border border-dashed border-signal" />
              ))}
            </span>
          </div>
        ))}
      </div>
      <div>
        <div className="flex h-2 overflow-hidden rounded-full bg-surface-raised">
          <span className="h-full w-[70%] bg-foreground" />
        </div>
        <p className="mt-3 flex justify-between gap-3">
          <span className="text-foreground">context kept</span>
          <span className="text-signal">up to 30% fewer tokens</span>
        </p>
      </div>
    </Frame>
  );
}

export function SenicVisual() {
  const tag = "absolute -top-2 left-3 bg-background px-1.5 text-signal";
  const box = "relative rounded-md border border-dashed";
  return (
    <Frame title="senic / component tree" status="sub-second first render" foot="Modular React · centralized state · Vite build">
      <div className="flex flex-1 flex-col gap-4 rounded-xl border bg-surface p-4">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
        </div>
        <div className={`${box} h-8`}>
          <span className={`${tag} bg-surface`}>&lt;Nav /&gt;</span>
        </div>
        <div className={`${box} flex-1`}>
          <span className={`${tag} bg-surface`}>&lt;Hero /&gt;</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${box} h-10`}>
              {i === 0 ? <span className={`${tag} bg-surface`}>&lt;Card /&gt;</span> : null}
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}
