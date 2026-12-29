import { useState } from "react";
import { ArrowDown, ArrowUpRight, RotateCcw } from "lucide-react";
import { profile } from "@/lib/portfolio";

/** A little ink-drawn character, not a portrait of Issam. */
function WavingMan() {
  return (
    <svg className="welcome-man" viewBox="0 0 260 320" fill="none" aria-hidden="true">
      <g stroke="var(--foreground)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M90 248 94 310h35l6-62m-2 0 9 62h37l-12-66" fill="var(--foreground)" />
        <path d="M83 133q-24 4-27 29l-4 51q0 24 27 26l6-40 1 53 86-8-7-89q-3-22-31-25Z" fill="var(--foreground)" />
        <path d="m99 112 2 24 24 13 17-17-5-27" fill="var(--background)" />
        <path d="M83 66q-5 55 34 58 35-1 34-52l-7-30-47 1Z" fill="var(--background)" />
        <path d="M82 79q-15-54 20-66 32-14 50 8 13 20-10 22-34-7-54 30Z" fill="var(--foreground)" />
        <path d="M101 25q18-10 36-1m-41 8q18-9 32-3" stroke="var(--background)" strokeWidth="2" />
        <rect x="89" y="65" width="25" height="20" rx="4" transform="rotate(-5 89 65)" />
        <rect x="121" y="62" width="25" height="20" rx="4" transform="rotate(-5 121 62)" />
        <path d="m114 71 7-1m-34 4-5-2m37 9-2 15 7 1m-20 9q13 9 25-3" />
        <circle cx="103" cy="74" r="1.5" fill="var(--foreground)" /><circle cx="132" cy="71" r="1.5" fill="var(--foreground)" />
        <path d="m96 135 16 27 19-23" stroke="var(--background)" />
        <path d="M65 205q16 22 44 24l10-15-38-26" fill="var(--background)" />
        <path d="M109 214q12-13 23-1 11 16-4 22-14 4-19-8m9-9 9 6" fill="var(--background)" />
        <g className="welcome-arm">
          <path d="m157 151 24 38q7 12 19 5 9-5 11-18l9-44-22-6-9 40-20-27" fill="var(--foreground)" />
          <path d="m199 133 7-29-15-9q-10-7-5-13 3-5 10 0l6 4-7-31q-2-9 5-10 6-1 8 8l4 18-2-32q-1-8 6-8 7 0 7 8l2 29 3-25q1-8 7-7 6 1 5 9l-2 28 5-18q3-8 8-5 5 2 2 10l-10 33q-3 17-16 22l-5 27Z" fill="var(--background)" />
          <path d="M213 97q8 6 16-2m-15-15-1-7m11 5-1-8" strokeWidth="2" />
          <path d="m199 129 21 6-3 11-21-6Z" fill="var(--foreground)" />
          <circle cx="209" cy="137" r="3" fill="var(--background)" stroke="none" />
        </g>
        <g stroke="var(--background)" strokeWidth="2"><path d="m99 178 2 0m20 8 2 0m25-13 2 0m-47 22 2 0m37 16 2 0m-7 19 2 0m-31 8 2 0" /></g>
      </g>
    </svg>
  );
}

/** Original interpretation of Kedhareswer's Waving Portfolio Landing visual direction. */
export function WavingOpening() {
  const [replay, setReplay] = useState(0);
  return (
    <div className="waving-opening">
      <div className="waving-meta label-mono"><span>Creative developer / Waterloo, ON</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-signal" />Open to internships</span></div>
      <div key={replay} className="waving-main" data-testid="welcome-sequence">
        <div className="character-intro" data-testid="waving-character" aria-hidden="true">
          <span className="intro-word intro-word-left">PO<br />FO</span>
          <WavingMan />
          <span className="intro-word intro-word-right">RT<br />LIO</span>
          <span className="intro-caption label-mono">Issam Ahmad <span>Say hello.</span></span>
        </div>
        <div className="welcome-reveal" data-testid="portfolio-welcome">
        <p className="handwritten hello">Hey, I'm Issam. Welcome to my</p>
        <h1 className="waving-title" aria-label="Welcome to my developer portfolio"><span>DEVELOPER</span><span className="title-outline">PORTFOLIO<span className="text-signal">.</span></span></h1>
        <p className="handwritten signature">real-time systems &amp; AI tools</p>
        </div>
      </div>
      <div className="waving-bottom">
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Computer Science at Wilfrid Laurier. Award-winning hackathon builds. Here to make useful things — and help people along the way.</p>
        <div className="flex flex-wrap items-center gap-5">
          <a className="waving-cta" href={`mailto:${profile.email}?subject=Opportunity%20for%20Issam`}>Let's work together <ArrowUpRight className="size-5" /></a>
          <a href="#work" className="inline-flex items-center gap-2 text-sm font-medium">Explore work <ArrowDown className="size-4" /></a>
          <button type="button" aria-label="Replay welcome animation" title="Replay welcome animation" onClick={() => setReplay(n => n + 1)} className="grid size-10 place-items-center rounded-full border hover:bg-surface"><RotateCcw className="size-4" /></button>
        </div>
      </div>
    </div>
  );
}
