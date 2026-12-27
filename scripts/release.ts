/* Marks a release: works out the version, adds it to CHANGELOG.md, commits and
   tags. It never pushes. Run it with `pnpm release`.
   Why releases work this way: adr/0002-date-based-releases.md */

import { execFileSync } from "node:child_process";

/** The version after `tags`: 26.12, then 26.12.1, 26.12.2 in the same month. */
export function nextVersion(tags: readonly string[], today: Date): string {
  const month = `${today.getFullYear() % 100}.${today.getMonth() + 1}`;
  const counters = tags
    .filter((tag) => tag === month || tag.startsWith(`${month}.`))
    .map((tag) => Number(tag.slice(month.length + 1)))
    .filter(Number.isInteger);
  return counters.length === 0
    ? month
    : `${month}.${Math.max(...counters) + 1}`;
}

class ReleaseError extends Error {}

function read(command: string, ...args: string[]): string {
  return execFileSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

function show(command: string, ...args: string[]): void {
  execFileSync(command, args, { stdio: "inherit" });
}

/** Runs `step`, and turns any failure into a one-line message. */
function orStop<T>(step: () => T, message: string): T {
  try {
    return step();
  } catch {
    throw new ReleaseError(message);
  }
}

function release(): void {
  orStop(
    () => read("git-cliff", "--version"),
    "git-cliff is not installed: https://git-cliff.org/docs/installation",
  );
  const branch = read("git", "branch", "--show-current");
  if (branch !== "main") {
    throw new ReleaseError(`Releases are made on main, this is ${branch}.`);
  }
  if (read("git", "status", "--porcelain") !== "") {
    throw new ReleaseError("There are uncommitted changes. Commit them first.");
  }
  orStop(
    () => read("git", "fetch", "origin", "main", "--tags"),
    "Can't reach Codeberg to look for newer commits and tags.",
  );
  if (read("git", "rev-list", "--count", "HEAD..origin/main") !== "0") {
    throw new ReleaseError("main is behind Codeberg. Run git pull first.");
  }

  const version = nextVersion(
    read("git", "tag", "--list").split("\n"),
    new Date(),
  );
  const section = ["--unreleased", "--tag", version];
  if (!/^- /m.test(read("git-cliff", ...section))) {
    throw new ReleaseError("Nothing to release since the last version.");
  }
  orStop(() => show("pnpm", "check"), "The checks failed, see above.");

  orStop(() => {
    try {
      show("git-cliff", ...section, "--prepend", "CHANGELOG.md");
      show("git", "add", "CHANGELOG.md");
      show("git", "commit", "-m", `chore(release): prepare for ${version}`);
    } catch (error) {
      // The tree was clean before, so this only undoes the lines above.
      read("git", "restore", "--staged", "--worktree", "CHANGELOG.md");
      throw error;
    }
  }, "Writing the changelog failed, nothing was changed.");
  show("git", "tag", "--annotate", version, "--message", version);

  console.log(`\nReleased ${version} locally. To publish it, which deploys:`);
  console.log("  git push --follow-tags");
}

if (import.meta.main) {
  try {
    release();
  } catch (error) {
    if (!(error instanceof ReleaseError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
