# 0002: Release by date with git-cliff

- Status: Accepted
- Date: 2026-12-25

## Context

The project had no tags and no changelog, so finding out what changed meant
reading the git history. Commits already follow the Conventional Commits format,
which tools can turn into a changelog.

Every push to `main` deploys, so a release doesn't ship anything. It marks a
point worth remembering. Nobody depends on this project as a library, so there is
no compatibility for a version number to promise.

## Decision

Releases are named after the year and month, for example `26.12`. A second
release in the same month is `26.12.1`. git-cliff writes `CHANGELOG.md` from the
commits, and `pnpm release` does the whole job locally but never pushes.

The first release is `26.8`, the rebuild on Astro. Earlier commits mostly predate
the commit format, so the changelog starts there.

Rejected:

- **Semantic versioning.** For a website, "major" or "minor" would be guesswork.
- **Releasing from CI.** The workflow would need permission to write to `main`.
- **git-cliff as an npm package.** It is a separate tool already installed on the
  machine, and the site doesn't need it to build.

## Consequences

- The commit type decides where a change appears in the changelog, so it is worth
  getting right. Commits that don't follow the format are left out.
- Dependency updates are left out on purpose, because they would drown out
  everything else.
- Releasing works only on a machine that has git-cliff installed.
