import { z } from "zod";

export const collaborationSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(255),
  projectTitle: z.string().trim().min(1, "Give your project a title.").max(150),
  idea: z.string().trim().min(10, "Tell me a little more about your idea.").max(3000),
  website: z.string().max(0, "Unable to submit this request.").optional(),
});
export type CollaborationInput = z.infer<typeof collaborationSchema>;