import { profile } from "./portfolio";
import type { CollaborationInput } from "./collaboration-schema";

// Sent as the form's page so FormSubmit keeps one activation for both preview and published.
const SITE_URL = "https://issamahmad.lovable.app";

export function buildForwardRequest(input: CollaborationInput) {
  return {
    url: `https://formsubmit.co/ajax/${profile.email}`,
    body: {
      _subject: `New project idea: ${input.projectTitle}`,
      _template: "table",
      _captcha: "false",
      // FormSubmit uses "email" as the reply-to, so replying in the inbox goes to the visitor.
      name: input.name,
      email: input.email,
      "Project title": input.projectTitle,
      Idea: input.idea,
    },
  };
}

/** Forwards a stored idea to the owner's inbox via FormSubmit. Returns whether it was accepted. */
export async function forwardCollaboration(input: CollaborationInput): Promise<boolean> {
  const { url, body } = buildForwardRequest(input);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: SITE_URL,
        Referer: `${SITE_URL}/`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
    const ok = res.ok && String(json?.success) === "true";
    if (!ok) console.error("FormSubmit forward not accepted:", res.status, json?.message);
    return ok;
  } catch (err) {
    console.error("FormSubmit forward failed:", err instanceof Error ? err.message : err);
    return false;
  }
}
