/* Forgejo gives every step a token that can write to this repo, and Codeberg
   Pages accepts it for publishing. Package code runs in the `run` steps, so
   they must not see it. */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens = ["FORGEJO_TOKEN", "GITHUB_TOKEN", "ACTIONS_RUNTIME_TOKEN"];

describe.each(["check.yaml", "publish.yaml"])("%s", (file) => {
  const runSteps = readFileSync(`.forgejo/workflows/${file}`, "utf8")
    .split(/^ {6}- (?=name: )/m)
    .slice(1)
    .filter((step) => /^ {8}run:/m.test(step));

  it("hides the automatic token from every run step", () => {
    expect(runSteps.length).toBeGreaterThan(0);
    for (const step of runSteps) {
      for (const token of tokens) {
        expect(step).toMatch(new RegExp(`^ {10}${token}: ""$`, "m"));
      }
    }
  });
});
