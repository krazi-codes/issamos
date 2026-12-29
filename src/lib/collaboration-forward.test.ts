import { describe, expect, it } from "vitest";
import { buildForwardRequest } from "./collaboration-forward.server";

describe("collaboration forwarding", () => {
  it("sends ideas to issam.ahmad9k@gmail.com with the visitor as reply-to", () => {
    const { url, body } = buildForwardRequest({
      name: "Sam",
      email: "sam@example.com",
      projectTitle: "Campus map",
      idea: "A shared map of study spots.",
    });
    expect(url).toBe("https://formsubmit.co/ajax/issam.ahmad9k@gmail.com");
    expect(body.email).toBe("sam@example.com");
    expect(body._subject).toContain("Campus map");
    expect(body.Idea).toBe("A shared map of study spots.");
  });
});
