import { createOpenAI } from "@ai-sdk/openai";
import { NoObjectGeneratedError, Output, streamText } from "ai";
import { z } from "zod";

import { createLovableAiGatewayRunIdFetch } from "./ai-run-id.server";
import { events, experience, projectsData, skillGroups } from "./portfolio";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1";
const MODEL = "openai/gpt-6-astra";

export const matchSchema = z.object({
  fitSummary: z.string(),
  matchScore: z.number(),
  projects: z.array(z.object({ id: z.string(), reason: z.string() })),
  experience: z.array(z.object({ title: z.string(), reason: z.string() })),
  matchingSkills: z.array(z.string()),
});
export type JobMatch = z.infer<typeof matchSchema>;

function portfolioContext() {
  return JSON.stringify({
    projects: projectsData.map((p) => ({
      id: p.id,
      name: p.name,
      tagline: p.tagline,
      award: p.award ?? null,
      description: p.description,
      highlights: p.highlights,
      techStack: p.techStack,
    })),
    experience: [
      ...experience.map((e) => ({ title: `${e.role} — ${e.org}`, points: e.points })),
      ...events.map((e) => ({ title: `${e.title} — ${e.role}`, points: e.points })),
    ],
    skills: skillGroups,
  });
}

const INSTRUCTIONS = `You help recruiters see how Issam Ahmad's portfolio fits a job description.
Only use facts from the portfolio data provided. Never invent projects, employers or skills.
Pick the 2-4 most relevant projects (use their exact "id") and 1-3 most relevant experience entries (use their exact "title").
Each reason is one or two sentences tying concrete portfolio facts to specific job requirements.
fitSummary: 2-3 sentences, written in third person, honest about gaps.
matchScore: integer 0-100.
matchingSkills: up to 10 skills from the portfolio that the job asks for.
If the text is not a job description, return an empty projects/experience list, matchScore 0, and say so in fitSummary.`;

export type MatchResult = { ok: true; match: JobMatch } | { ok: false; error: string };

export async function runJobMatch(jobDescription: string): Promise<MatchResult> {
  const apiKey = process.env['LOVABLE_API_KEY'];
  if (!apiKey) return { ok: false, error: "The AI matcher isn't configured yet." };

  const runIdFetch = createLovableAiGatewayRunIdFetch();
  const provider = createOpenAI({
    baseURL: GATEWAY_URL,
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });

  try {
    const result = streamText({
      model: provider.responses(MODEL),
      instructions: INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: `PORTFOLIO DATA:\n${portfolioContext()}\n\nJOB DESCRIPTION:\n${jobDescription}`,
        },
      ],
      output: Output.object({ schema: matchSchema }),
      maxRetries: 0,
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          store: false,
          include: ["reasoning.encrypted_content"],
        },
      },
    });
    const match = await result.output;
    const validIds = new Set(projectsData.map((p) => p.id));
    match.projects = match.projects.filter((p) => validIds.has(p.id));
    match.matchScore = Math.max(0, Math.min(100, Math.round(match.matchScore)));
    return { ok: true, match };
  } catch (err) {
    console.error("job match failed", err);
    if (NoObjectGeneratedError.isInstance(err)) {
      return { ok: false, error: "The AI couldn't produce a match. Try a fuller job description." };
    }
    const status = (err as { statusCode?: number }).statusCode;
    if (status === 429) return { ok: false, error: "Too many requests right now — please try again in a minute." };
    if (status === 402 || status === 403)
      return { ok: false, error: "The AI matcher is temporarily unavailable." };
    return { ok: false, error: "Something went wrong analysing that job. Please try again." };
  }
}
