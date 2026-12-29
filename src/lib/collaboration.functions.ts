import { createServerFn } from "@tanstack/react-start";
import { collaborationSchema } from "./collaboration-schema";

export const submitCollaboration = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => collaborationSchema.parse(input))
  .handler(async ({ data }) => {
    // Public, write-only intake: never accept table names or return private rows.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count, error: countError } = await supabaseAdmin
      .from("collaboration_submissions")
      .select("id", { count: "exact", head: true })
      .eq("email", data.email)
      .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
    if (countError) return { ok: false, error: "Couldn't save your idea. Please try again." };
    if ((count ?? 0) >= 3) return { ok: false, error: "You've sent a few ideas recently. Please try again in an hour." };
    const { error } = await supabaseAdmin.from("collaboration_submissions").insert({
      name: data.name,
      email: data.email,
      project_title: data.projectTitle,
      idea: data.idea,
    });
    if (error) return { ok: false, error: "Couldn't save your idea. Please try again." };
    // The idea is already stored, so a forwarding failure never fails the visitor's submit.
    const { forwardCollaboration } = await import("./collaboration-forward.server");
    await forwardCollaboration(data);
    return { ok: true };
  });