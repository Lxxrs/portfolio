# Portfolio

[![Built with Astro](src/assets/badges/built-with-astro.svg)](https://astro.build) [![status-badge](https://codeberg.org/Lxrs/portfolio/badges/workflows/publish.yaml/badge.svg)](https://codeberg.org/Lxrs/portfolio/actions)

One-page portfolio with a terminal/fsociety-lite aesthetic. Privacy-first:
no analytics, no cookies, noindex everywhere, and no third-party requests
except one opt-in exception — an embedded Tor Snowflake proxy widget.

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Framework    | Astro (static output, zero islands) |
| Styling      | Tailwind CSS + CSS design tokens    |
| Client JS    | Bundled `src/scripts/ui.ts`         |
| CI/CD        | Forgejo Actions → Codeberg Pages    |
| Dependencies | pnpm, updated by Renovate           |

Exact versions are in `package.json` (packages and pnpm) and `.node-version`
(Node).

[Changelog](CHANGELOG.md) · [Decisions](adr/README.md)

## Commands

```sh
pnpm install       # once, and after pulling changes
pnpm dev           # dev server
pnpm check         # formatting, types and tests: the same checks as CI
pnpm build         # type check + production build -> dist/
pnpm preview       # serve dist/ locally (CSP testable here, NOT in dev)
pnpm format        # fix the formatting
pnpm release       # changelog + tag, see "Releasing"
```

## Editing content

Everything editable lives in `src/data/`:
`site.ts` (identity) · `projects.ts` (case studies) · `skills.ts` (tree) ·
`social.ts` (chips) · `now.ts` (the `$ now` line).

## How it gets online

- **Pull request** → `check.yaml` runs `pnpm check` and a build. `main` only
  accepts a merge when both pass.
- **Push or merge to `main`** → `publish.yaml` runs the same checks, then
  publishes `dist/` to Codeberg Pages. If a check fails, nothing is published.
- **Every Monday** → `renovate.yaml` looks for updates and opens pull requests.

The first two run on [my own runner](#the-runner), Renovate on one of Codeberg's.

Response headers are set in `public/_headers`. Codeberg Pages allows only a few,
and silently drops all of them if one isn't allowed, so a test guards that file.

## Maintenance

Back after a few months? Start with the monthly routine.

### Monthly routine

1. Look at the open [pull requests](https://codeberg.org/Lxrs/portfolio/pulls)
   and the issue called "Dependency Dashboard", which lists everything Renovate
   knows about.
2. No new Renovate pull requests for weeks? Check in the
   [Actions tab](https://codeberg.org/Lxrs/portfolio/actions) that the Renovate
   workflow is enabled and that its last run is green.
3. Get up to date: `git pull`, then `pnpm install`.
4. Run `pnpm audit` and go through [the questions below](#reading-pnpm-audit).
5. Update `src/data/now.ts`.
6. Look at [the dates to remember](#dates-to-remember).

### Reviewing a Renovate pull request

Renovate opens one pull request for all small updates and one for each major
update. New releases wait 7 days first. Security fixes don't: they are marked
`[SECURITY]` and open with the next run.

1. **Is the check green?** If not, the update breaks something. Leave the pull
   request open; a later release often fixes it. The exception is a
   [security fix with a red check](#a-security-fix-with-a-red-check).
2. **Small updates:** skim the release notes, then merge.
3. **Major updates:** read "breaking changes" in the release notes. Then try it:
   `git fetch`, `git switch <branch>`, `pnpm install`, `pnpm build`,
   `pnpm preview`, and click through the site.
4. **After merging,** open [larmart.de](https://larmart.de) once it is deployed.
   That takes about a minute.

Check or deploy stuck on "Waiting"? Then [the runner](#the-runner) is probably off.

Release notes missing? The GitHub token has probably expired, see
[the dates to remember](#dates-to-remember).

### A security fix with a red check

Don't leave this one open. Often nothing is broken: the fix needs other packages
that were released with it, and pnpm refuses those because they are younger than
7 days. Renovate then comments "Artifact update problem", and the check fails with
`ERR_PNPM_OUTDATED_LOCKFILE`.

1. `git fetch`, then `git switch <branch>`.
2. Run `pnpm install`. If it names packages that are too young, allow them as
   described in [Installing a brand-new version](#installing-a-brand-new-version).
3. Run `pnpm check` and `pnpm build`, commit, push, and merge once it is green.

If `pnpm install` works but a check fails, the update really does break something.
Fix that on the same branch.

### Reading `pnpm audit`

An advisory is a reason to look, not to panic. Ask:

1. **Does it reach visitors?** The site is static, so almost every package only
   runs while building. Visitors only get the HTML, CSS and `ui.ts`.
2. **Whose input does it process?** While building, that is only our own files.
3. **Is there a fix?** `pnpm why <package>` shows what pulls it in. If the package
   above it has no update yet, wait for one.

Act right away if it reaches visitors, or if a package was compromised: that
code runs on your machine and in CI, so also replace the tokens listed below.

Example from December 2026: 9 advisories for `domutils` and `css-what`, 2 of them
high. Both belong to Astro's SVG optimizer, which only reads the SVG files in
this repo. No fixed optimizer was available, so the right answer was to wait.

### Installing a brand-new version

pnpm refuses packages younger than 7 days, because most compromised releases are
found within days. If it can't wait, add every package it names to
`pnpm-workspace.yaml`, install, and delete the list again a week later:

```yaml
minimumReleaseAgeExclude:
  - astro@7.5.3
  - "@astrojs/runtime@0.1.5" # names with an @ in front need quotes
```

### Major upgrades

Renovate opens the pull requests, also for Node and pnpm. This is what to know
before merging, or when you do it by hand.

- **Astro:** follow the
  [upgrade guide](https://docs.astro.build/en/upgrade-astro/) and make the changes
  it names on the same branch.
- **Node:** change `.node-version`. Use an
  [LTS version](https://nodejs.org/en/about/previous-releases), and keep
  `@types/node` on the same major version.
- **pnpm:** change `packageManager` in `package.json`. pnpm then switches to that
  version by itself.
- **TypeScript:** stays on 6, because `astro check` doesn't run with 7. Switch
  when Astro's replacement,
  [`@astrojs/ts-content-mapper`](https://github.com/withastro/astro/tree/main/packages/language-tools/ts-content-mapper),
  is no longer experimental. Then also remove the TypeScript rule from
  `renovate.json`.

### Releasing

A release marks a point worth remembering. It doesn't deploy anything new, since
every push to `main` does that already.

1. On `main`, run `pnpm release`. It names the version after the month (`26.12`,
   then `26.12.1`), updates the changelog, commits and tags.
2. Check it with `git show`.
3. Publish it with `git push --follow-tags`.

Changed your mind before pushing? `git tag -d <version>`, then
`git reset --hard HEAD~1`.

The changelog is written from commit messages, so they follow
[Conventional Commits](https://www.conventionalcommits.org/):
`type(scope): what changed`, for example `fix(content): correct a typo`.

### The runner

Checks and deploys run on my own server, under the label `forgejo-runner`. Why, and
what it has to look like, is in [decision 0003](adr/0003-own-runner.md).

- **Is it online?** See the
  [runner settings](https://codeberg.org/user/settings/actions/runners) on Codeberg.
- **It was off?** Waiting jobs start once it is back. Forgejo cancels jobs that
  have waited for a day; run those again from the
  [Actions tab](https://codeberg.org/Lxrs/portfolio/actions).
- **It stays off for longer?** Change `runs-on` in `check.yaml` and `publish.yaml`
  to `codeberg-small`. Leave out `-lazy`: those runners are slow to start on
  purpose.
- **A pull request from a stranger?** Forgejo asks before running it. Read the
  changes first, workflow files included, and choose "Approve once", never
  "Approve always".

### Undoing a bad deploy

```sh
git revert <commit>         # for a merged pull request: git revert -m 1 <commit>
git push
```

This keeps the history and deploys the previous state again.

### Dates to remember

| What                                                   | When             | What to do                                                  |
| ------------------------------------------------------ | ---------------- | ----------------------------------------------------------- |
| `public/.well-known/security.txt` expires              | 2027-08-10       | Check the contacts and set a new date, at most a year ahead |
| `RENOVATE_TOKEN` (Codeberg, bot account)               | If it has expiry | Create a new one, permissions are listed in `renovate.yaml` |
| `GH_TOKEN` (GitHub, no permissions, for release notes) | If it has expiry | Create a new one without any permissions                    |

`RENOVATE_TOKEN` can also publish the site. If it ever leaks, delete it on Codeberg
right away, then create a new one.

Both tokens are stored in the
[repo's Actions secrets](https://codeberg.org/Lxrs/portfolio/settings/actions/secrets).

### pnpm commands

| Command            | When to use it                                                      |
| ------------------ | ------------------------------------------------------------------- |
| `pnpm outdated`    | See which packages have newer versions                              |
| `pnpm audit`       | See known security issues                                           |
| `pnpm why <name>`  | Find out what pulls a package in                                    |
| `pnpm update`      | Refresh indirect packages; direct ones have exact versions and stay |
| `pnpm upgrade`     | The same command under another name                                 |
| `pnpm dedupe`      | Merge duplicate versions in the lockfile                            |
| `pnpm prune`       | Remove installed packages the project no longer lists               |
| `pnpm clean`       | Delete `node_modules` for a fresh start, then `pnpm install`        |
| `pnpm doctor`      | Check pnpm itself when something is odd                             |
| `pnpm pkg`         | Read or change `package.json`, e.g. `pnpm pkg get dependencies`     |
| `pnpm self-update` | Don't use it on a Mac where Nix installs pnpm: it adds a second one |
| `pnpm help <name>` | Look up any of these                                                |

Renovate does most of this. To update a direct package yourself, name the
version: `pnpm add --save-exact astro@7.5.2` (with `--save-dev` for development
packages). `pnpm update --latest` updates everything at once, but also moves
TypeScript to 7.

### Documentation

- **Site:** [Astro](https://docs.astro.build/) ·
  [Astro configuration](https://docs.astro.build/en/reference/configuration-reference/) ·
  [Vite](https://vite.dev/guide/) · [Tailwind CSS](https://tailwindcss.com/docs) ·
  [TypeScript](https://www.typescriptlang.org/docs/)
- **Quality:** [Vitest](https://vitest.dev/guide/) ·
  [Prettier](https://prettier.io/docs/)
- **Dependencies:** [pnpm settings](https://pnpm.io/settings) ·
  [pnpm audit](https://pnpm.io/cli/audit) ·
  [Renovate](https://docs.renovatebot.com/)
- **Publishing:** [Forgejo Actions](https://forgejo.org/docs/latest/user/actions/) ·
  [Codeberg Pages](https://docs.codeberg.org/codeberg-pages/) ·
  [git-cliff](https://git-cliff.org/docs/)

## License

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
