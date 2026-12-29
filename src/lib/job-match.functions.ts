import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const input = z.object({ jobDescription: z.string().trim().min(40).max(12000) });

export const matchJob = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const { runJobMatch } = await import("./job-match.server");
    return runJobMatch(data.jobDescription);
  });
