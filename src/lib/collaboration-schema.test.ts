import { describe, expect, it } from "vitest";
import { collaborationSchema } from "./collaboration-schema";
import { profile } from "./portfolio";

const valid = { name: " Alex ", email: "ALEX@example.com", projectTitle: "Community tool", idea: "A tool to connect local volunteer projects." };
describe("collaboration submissions", () => {
  it("uses the requested contact email", () => expect(profile.email).toBe("issam.ahmad9k@gmail.com"));
  it("normalizes valid input", () => expect(collaborationSchema.parse(valid)).toMatchObject({ name: "Alex", email: "alex@example.com" }));
  it("rejects invalid email", () => expect(collaborationSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false));
  it("rejects empty titles", () => expect(collaborationSchema.safeParse({ ...valid, projectTitle: " " }).success).toBe(false));
  it("rejects oversized ideas", () => expect(collaborationSchema.safeParse({ ...valid, idea: "x".repeat(3001) }).success).toBe(false));
  it("rejects bot honeypot input", () => expect(collaborationSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false));
});