import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { collaborationSchema } from "@/lib/collaboration-schema";
import { submitCollaboration } from "@/lib/collaboration.functions";

export function CollaborationForm() {
  const submit = useServerFn(submitCollaboration);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ email: string; title: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const parsed = collaborationSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details."); return; }
    setBusy(true);
    setError(null);
    try {
      const result = await submit({ data: parsed.data });
      if (result.ok) setSent({ email: parsed.data.email, title: parsed.data.projectTitle });
      else setError(result.error ?? "Couldn't save your idea. Please try again.");
    } catch {
      setError("Couldn't save your idea. Please try again, or contact me by email.");
    } finally { setBusy(false); }
  }

  return (
    <div>
      {sent ? (
        <div role="status" className="rounded-2xl border bg-surface p-6 sm:p-8">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
            <CheckCircle2 className="size-8 shrink-0 text-signal" />
            <div className="min-w-0">
              <h4 className="font-display text-2xl font-semibold">Idea sent — thank you!</h4>
              <p className="mt-2 break-words text-muted-foreground">“{sent.title}” is on its way to me.</p>
            </div>
          </div>
          <h5 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">What happens next</h5>
          <ol className="mt-4 space-y-4">
            {[
              "I read every idea myself.",
              <>I reply by email to <span className="break-all font-medium text-foreground">{sent.email}</span>, so keep an eye on that inbox and your spam folder.</>,
              "If it looks like a fit, we set up a chat and plan how to build it together.",
            ].map((step, i) => (
              <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
                <span className="min-w-0 pt-0.5 text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
          <Button variant="outline" className="mt-8" onClick={() => setSent(null)}>Share another idea</Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5" aria-label="Project collaboration">
          <fieldset disabled={busy || !ready} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2"><label htmlFor="collab-name" className="text-sm font-medium">Name</label><Input id="collab-name" name="name" autoComplete="name" required maxLength={100} className="h-11 bg-surface" /></div>
              <div className="space-y-2"><label htmlFor="collab-email" className="text-sm font-medium">Email</label><Input id="collab-email" name="email" type="email" autoComplete="email" required maxLength={255} className="h-11 bg-surface" /></div>
            </div>
            <div className="space-y-2"><label htmlFor="collab-title" className="text-sm font-medium">Project title</label><Input id="collab-title" name="projectTitle" required maxLength={150} className="h-11 bg-surface" /></div>
            <div className="space-y-2"><label htmlFor="collab-idea" className="text-sm font-medium">Your idea</label><Textarea id="collab-idea" name="idea" required minLength={10} maxLength={3000} rows={5} className="bg-surface" /></div>
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <p className="text-xs text-muted-foreground">Your contact details and idea stay private.</p>
            {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" disabled={busy || !ready} className="h-11 rounded-full px-6">{busy ? <Loader2 className="animate-spin" /> : <Send />}{busy ? "Sending…" : "Send project idea"}</Button>
          </fieldset>
        </form>
      )}
    </div>
  );
}