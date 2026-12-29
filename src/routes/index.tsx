import { createFileRoute, Link } from "@tanstack/react-router";
import { type ComponentType } from "react";
import { ArrowDown, ArrowUpRight, Check, FileText, Github, Linkedin, Mail, Star, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CollaborationForm } from "@/components/CollaborationForm";
import { FruitNinja } from "@/components/FruitNinja";
import { AutonomyVisual, DubbifyVisual, SenicVisual } from "@/components/ProjectVisuals";
import { WavingOpening } from "@/components/WavingOpening";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import {
  beyondCode,
  education,
  events,
  experience,
  heroQuotes,
  profile,
  projectsData,
  skillGroups,
  stats,
} from "@/lib/portfolio";

const TITLE = "Issam Ahmad — Full-stack developer for real-time systems & AI tools";
const DESCRIPTION =
  "Issam Ahmad builds real-time systems, AI tools and cloud apps. Award-winning hackathon projects, community leadership, and open to internships.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
  component: Landing,
});

const NAV = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#about", label: "About" },
];

const VISUALS: Record<string, ComponentType> = {
  Dubbify: DubbifyVisual,
  Autonomy: AutonomyVisual,
  SENIC: SenicVisual,
};

const HIRE_MAIL = `mailto:${profile.email}?subject=${encodeURIComponent("Opportunity for Issam")}`;

function Landing() {
  const featured = projectsData.filter((p) => p.featured);
  const more = projectsData.filter((p) => !p.featured);
  const quote = heroQuotes[0];


  return (
    <div className="bold-portfolio min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 sm:flex sm:justify-between">
          <a href="#top" className="min-w-0 truncate font-display text-lg font-semibold tracking-tight">
            Issam Ahmad
          </a>
          <nav className="hidden items-center gap-6 sm:flex" aria-label="Sections">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeSwitcher />
            <Button asChild variant="hero" className="h-10 px-5">
              <a href="#contact">Hire me</a>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section id="top" className="portfolio-opening mx-auto max-w-6xl px-5 pb-10">
          <WavingOpening />
          <dl className="mt-14 grid grid-cols-2 border-t lg:grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`border-b py-6 pr-5 lg:border-b-0 ${i % 2 ? "pl-5 max-lg:border-l" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""}`}
              >
                <dd className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{s.value}</dd>
                <dt className="mt-2 text-sm leading-snug text-muted-foreground">{s.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 lg:py-20">
          <SectionHeading
            index="01"
            label="Selected work"
            title="Built fast. Engineered properly."
            lead="Three hackathon builds where I owned real engineering: streaming pipelines, editor tooling and fast front ends."
          />

          <div className="mt-12 space-y-16 lg:space-y-24">
            {featured.map((p, i) => {
              const Visual = VISUALS[p.id];
              return (
                <article key={p.id} className="case-study grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                  {Visual ? (
                    <div className={`project-tilt ink-scope overflow-hidden rounded-2xl border ${i % 2 ? "lg:order-2" : ""}`} onPointerMove={e => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty("--tilt-x", `${((e.clientY-r.top)/r.height-0.5)*-6}deg`);
                      e.currentTarget.style.setProperty("--tilt-y", `${((e.clientX-r.left)/r.width-0.5)*6}deg`);
                    }} onPointerLeave={e => { e.currentTarget.style.setProperty("--tilt-x", "0deg"); e.currentTarget.style.setProperty("--tilt-y", "0deg"); }}>
                      <Visual />
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <p className="label-mono text-muted-foreground">
                      {String(i + 1).padStart(2, "0")} · {p.event} · {p.date}
                    </p>
                    <h3 className="mt-4 text-4xl font-semibold sm:text-5xl">{p.name}</h3>
                    <p className="mt-2 text-lg font-medium">{p.tagline}</p>
                    {p.award ? (
                      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-foreground px-3.5 py-1.5 text-sm font-medium text-background">
                        <Trophy className="size-4 shrink-0" /> Winner · {p.award}
                      </p>
                    ) : null}
                    <p className="mt-5 leading-relaxed text-muted-foreground">{p.description}</p>
                    <ul className="mt-5 space-y-2.5">
                      {p.highlights.map((h) => (
                        <li key={h} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm leading-relaxed">
                          <Check className="mt-0.5 size-4 text-signal" aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <dl className="mt-6 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-t pt-5 text-sm">
                      <dt className="label-mono pt-0.5 text-muted-foreground">Role</dt>
                      <dd>
                        {p.role} · team of {p.teamSize}
                      </dd>
                      <dt className="label-mono pt-0.5 text-muted-foreground">Stack</dt>
                      <dd className="text-muted-foreground">{p.techStack.join(" · ")}</dd>
                    </dl>
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <a
                        href={p.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border-b border-foreground pb-0.5 text-sm font-semibold transition-colors hover:border-signal hover:text-signal"
                      >
                        <Github className="size-4" /> View {p.name} source <ArrowUpRight className="size-4" />
                      </a>
                      {p.githubStats && p.githubStats.stars > 0 ? (
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                          <Star className="size-3.5" aria-hidden="true" /> {p.githubStats.stars} stars
                        </span>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <h3 className="mt-20 text-2xl font-semibold">More projects</h3>
          <ul className="mt-5 border-t">
            {more.map((p) => (
              <li key={p.id}>
                <a
                  href={p.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1 border-b py-5 transition-colors hover:bg-surface md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)_minmax(0,1.1fr)_auto] md:px-3"
                >
                  <span className="order-1 font-display text-xl font-medium tracking-tight">{p.name}</span>
                  <span className="order-3 col-span-2 text-sm text-muted-foreground md:order-2 md:col-span-1">{p.tagline}</span>
                  <span className="order-4 col-span-2 font-mono text-xs text-muted-foreground md:order-3 md:col-span-1">
                    {p.techStack.join(" · ")}
                  </span>
                  <ArrowUpRight
                    className="order-2 size-5 self-center text-muted-foreground transition-colors group-hover:text-signal md:order-4"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="experience" className="scroll-mt-20 border-y bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.5fr)] lg:gap-16 lg:py-20">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <SectionHeading
                index="02"
                label="Experience"
                title="I lead, not just code."
                lead="Growing a developer community and running live broadcasts, alongside my degree."
              />
            </div>
            <div className="min-w-0">
              {experience.map((e) => (
                <article key={e.org} className="border-t py-7 first:border-t-0 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="text-2xl font-semibold">{e.role}</h3>
                    {"period" in e && e.period ? <p className="font-mono text-xs text-muted-foreground">{e.period}</p> : null}
                  </div>
                  <p className="mt-1 text-sm font-medium text-signal">
                    {e.org} · {e.location}
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                    {e.points.map((pt) => (
                      <li key={pt} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                        <span className="mt-2 size-1.5 rounded-full bg-border" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}

              <article className="border-t py-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="text-2xl font-semibold">{education.degree}</h3>
                  <p className="font-mono text-xs text-muted-foreground">{education.graduation}</p>
                </div>
                <p className="mt-1 text-sm font-medium text-signal">
                  {education.school} · {education.location}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Focus: {education.focus}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Coursework: {education.coursework.join(", ")}.</p>
              </article>

              <div id="events" className="scroll-mt-24 border-t pt-7">
                <h3 className="text-2xl font-semibold">Hackathons I&apos;ve hosted</h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {events.map((ev) => (
                    <article key={ev.title} className="rounded-2xl border bg-background p-6">
                      <h4 className="text-xl font-semibold">
                        <a href={ev.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-signal">
                          {ev.title} <ArrowUpRight className="size-4" />
                        </a>
                      </h4>
                      <p className="mt-1 text-sm text-muted-foreground">{ev.role}</p>
                      {ev.stats ? (
                        <dl className="mt-5 grid grid-cols-3 gap-3 border-t pt-4">
                          {ev.stats.map((st) => (
                            <div key={st.label}>
                              <dd className="font-display text-2xl font-semibold tracking-tight">{st.value}</dd>
                              <dt className="text-xs text-muted-foreground">{st.label}</dt>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <p className="mt-5 border-t pt-4 text-sm leading-relaxed text-muted-foreground">{ev.points[0]}</p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="skills" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 lg:py-20">
          <SectionHeading index="03" label="Skills" title="What I work with." />
          <div className="mt-10 grid gap-x-8 border-t sm:grid-cols-2 lg:grid-cols-4">
            {skillGroups.map((g) => (
              <div key={g.title} className="border-b py-6 lg:border-b-0">
                <h3 className="label-mono text-signal">{g.title}</h3>
                <ul className="mt-4 space-y-1.5 text-[0.95rem]">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="scroll-mt-20 border-y bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
            <div>
              <p className="label-mono text-muted-foreground">04 · About</p>
              <h2 className="mt-4 text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.08] font-semibold text-balance">
                I&apos;m in tech to help people. Code is the best tool I&apos;ve got for it.
              </h2>
              {quote ? (
                <figure className="mt-8 border-l-2 border-signal pl-5">
                  <blockquote className="text-lg leading-relaxed">&ldquo;{quote.text}&rdquo;</blockquote>
                  <figcaption className="mt-2 text-sm text-muted-foreground">
                    {quote.author}, {quote.role} ·{" "}
                    <a href={quote.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                      source
                    </a>
                  </figcaption>
                </figure>
              ) : null}
            </div>
            <div className="min-w-0">
              <div className="space-y-5 leading-relaxed text-muted-foreground">
                <p>
                  I&apos;m not here just to write code or chase a paycheck. I want to{" "}
                  <span className="font-medium text-foreground">leave the world better than I found it</span>, and
                  building software is how I do that.
                </p>
                <p>
                  Community is what I love most. Growing the AWS Student Builders Group at Laurier, running cloud
                  workshops, mentoring study groups and hosting hackathons — the best part is always watching someone
                  ship something they didn&apos;t think they could.
                </p>
                <p>
                  If you&apos;re building something, I&apos;m always open to{" "}
                  <span className="font-medium text-foreground">partnering up</span>: hackathon teams, side projects or
                  community tools. If it helps people, I&apos;m in.
                </p>
              </div>
              <dl className="mt-8 border-t">
                {beyondCode.map((b) => (
                  <div key={b.title} className="grid gap-x-4 gap-y-1 border-b py-3.5 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
                    <dt className="font-medium">{b.title}</dt>
                    <dd className="text-muted-foreground">{b.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="play" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 lg:py-20">
          <SectionHeading index="05" label="Break time" title="Before you go, slice some fruit." />
          <FruitNinja />
        </section>

        <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-16 lg:pb-20">
          <div className="ink-scope grid gap-12 rounded-3xl border p-7 sm:p-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:p-16">
            <div className="min-w-0">
              <p className="label-mono text-muted-foreground">06 · Contact</p>
              <h2 className="mt-4 text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] font-semibold">Let&apos;s build something.</h2>
              <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
                Open to internships, hackathon teams and collaborations in AI, real-time systems and cloud. Email is the
                fastest way to reach me.
              </p>
              <a
                href={HIRE_MAIL}
                className="mt-8 inline-flex max-w-full items-center gap-3 border-b border-signal pb-1 font-display text-xl font-medium break-all transition-colors hover:text-signal sm:text-2xl"
              >
                {profile.email}
              </a>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="glass" className="h-11 px-5">
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    <Linkedin /> LinkedIn
                  </a>
                </Button>
                <Button asChild variant="glass" className="h-11 px-5">
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    <Github /> GitHub
                  </a>
                </Button>
                {profile.resume ? (
                  <Button asChild variant="glass" className="h-11 px-5">
                    <a href={profile.resume} download="Issam-Ahmad-Resume.pdf">
                      <FileText /> Download resume
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="min-w-0">
              <h3 className="text-2xl font-semibold">Or send me your idea</h3>
              <p className="mt-2 mb-6 text-sm text-muted-foreground">A role, a hackathon team or a side project — tell me about it and I&apos;ll reply by email.</p>
              <CollaborationForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Issam Ahmad · {profile.location}
          </p>
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">GitHub</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">LinkedIn</a>
            <a href={HIRE_MAIL} className="hover:text-foreground">Email</a>
            <Link to="/os" className="hover:text-foreground">Try IssamOS</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid size-12 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
    >
      {children}
    </a>
  );
}

function SectionHeading({ index, label, title, lead }: { index: string; label: string; title: string; lead?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="label-mono text-muted-foreground">
        {index} · {label}
      </p>
      <h2 className="mt-4 text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.08] font-semibold text-balance">{title}</h2>
      {lead ? <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{lead}</p> : null}
    </div>
  );
}
