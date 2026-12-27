# 0001: Update dependencies with Renovate on Codeberg

- Status: Accepted
- Date: 2026-12-25

## Context

Dependencies were set to `latest` and updated by hand every few weeks. Updates
came in large batches, nothing was tested before it went live, and security
fixes waited until someone looked.

Codeberg offers no shared update bot, so Renovate has to be run by myself. Pushing to
`main` deploys the site, which makes every update a possible way in for a
compromised package.

## Decision

Renovate runs weekly as a Forgejo Actions workflow on Codeberg's hosted runners,
with its own bot account. It only opens pull requests. Every pull request is
checked, and a human merges it.

- New releases wait 7 days, because most compromised packages are noticed within
  days. Renovate and pnpm both enforce this. Security fixes skip the wait, but
  packages released together with a fix have to be allowed by hand.
- Small updates share one pull request. Major updates get their own.
- Versions are exact, and workflow actions are pinned to a commit.

Rejected:

- **Merging small updates automatically.** Less work, but a compromised package
  could go live without anyone seeing it.
- **Running Renovate in the homelab.** The bot's token would stay at home, but
  it would be one more service to maintain, and updates would stop whenever it is
  down. This is the fallback if the hosted runners become too limited.

## Consequences

- Updates cost a few minutes a week, and each one is tested on its own.
- The bot's token is stored as a secret on Codeberg. `main` has to stay
  protected, so that the bot can never push to it.
- Protecting `main` doesn't protect the site by itself. Codeberg Pages lets any
  token publish that may write to this repo. That includes the bot's token, so a
  leak is urgent.
- The checks run package code before anyone has reviewed it. Forgejo gives every
  step such a token too, so the steps that run package code get empty ones. This
  makes an attack harder, not impossible: the token still exists in the same
  container.
- Renovate reports security problems only for direct dependencies. The others
  need `pnpm audit`, which is part of the monthly routine in the
  [README](../README.md#maintenance).
- A brand-new release can't be installed right away. The README explains how to
  allow one in an emergency.
