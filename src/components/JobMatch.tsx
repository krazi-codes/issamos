import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Briefcase, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { matchJob } from "@/lib/job-match.functions";
import { projectsData } from "@/lib/portfolio";

type Match = Extract<Awaited<ReturnType<typeof matchJob>>, { ok: true }>["match"];

export function JobMatch() {
  const run = useServerFn(matchJob);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [match, setMatch] = useState<Match | null>(null);

  const tooShort = jd.trim().length < 40;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (tooShort || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await run({ data: { jobDescription: jd } });
      if (res.ok) setMatch(res.match);
      else setError(res.error);
    } catch {
      setError("Something went wrong analysing that job. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <form onSubmit={onSubmit} className="reveal flex flex-col rounded-3xl border bg-surface p-6 shadow-card sm:p-8">
        <textarea
          id="jd"
          aria-label="Job description"
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          maxLength={12000}
          placeholder="e.g. Software Engineering Intern — build real-time features with Python, React and AWS…"
          className="min-h-56 flex-1 resize-y rounded-2xl border bg-background p-4 text-sm outline-none focus:border-primary"
        />
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">{tooShort ? "Add a bit more detail to match" : `${jd.length} characters`}</span>
          <Button type="submit" variant="hero" size="sm" className="h-10 px-5" disabled={tooShort || loading}>
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles />} {loading ? "Matching…" : "Find my fit"}
          </Button>
        </div>
        {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
      </form>

      <div className="reveal rounded-3xl border-tech p-6 sm:p-8" aria-live="polite">
        {!match ? (
          <div className="flex h-full min-h-56 flex-col items-center justify-center text-center text-muted-foreground">
            <Sparkles className="size-10 text-secondary" />
            <p className="mt-4 max-w-xs text-sm">
              {loading ? "Reading the role and comparing it with Issam's work…" : "Your tailored shortlist of projects and experience will appear here."}
            </p>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-4">
              <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary font-display text-2xl font-bold text-primary-foreground">
                {match.matchScore}
              </div>
              <p className="text-sm text-muted-foreground">{match.fitSummary}</p>
            </div>

            {match.projects.length ? (
              <>
                <h3 className="mt-7 text-xs font-medium tracking-widest text-secondary uppercase">Relevant projects</h3>
                <ul className="mt-3 space-y-3">
                  {match.projects.map((m) => {
                    const p = projectsData.find((x) => x.id === m.id);
                    if (!p) return null;
                    return (
                      <li key={m.id} className="rounded-2xl bg-muted p-4">
                        <a href={p.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold hover:text-primary">
                          {p.name} <ArrowUpRight className="size-4" />
                        </a>
                        <p className="mt-1 text-sm text-muted-foreground">{m.reason}</p>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}

            {match.experience.length ? (
              <>
                <h3 className="mt-7 text-xs font-medium tracking-widest text-secondary uppercase">Relevant experience</h3>
                <ul className="mt-3 space-y-3">
                  {match.experience.map((x) => (
                    <li key={x.title} className="flex gap-3 text-sm">
                      <Briefcase className="mt-0.5 size-4 shrink-0 text-accent" />
                      <span>
                        <span className="font-semibold">{x.title}</span>
                        <span className="block text-muted-foreground">{x.reason}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {match.matchingSkills.length ? (
              <div className="mt-7 flex flex-wrap gap-2">
                {match.matchingSkills.map((s) => (
                  <span key={s} className="rounded-full bg-muted px-3 py-1 text-xs">{s}</span>
                ))}
              </div>
            ) : null}

            <Button asChild variant="glass" size="sm" className="mt-7 h-10 px-5">
              <a href="#contact">Talk to Issam about this role</a>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
