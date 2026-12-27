# 0003: Check and publish on my own runner

- Status: Accepted
- Date: 2026-12-27

## Context

Every pull request is checked, and every push to `main` is checked and published.
Both ran on Codeberg's "lazy" runners, which start late on purpose to spread the
load. One check waited almost 14 minutes for a job that takes one.

Other repos of mine need a runner too.

A runner executes whatever a workflow or a package tells it to. This repo is
public, and update pull requests run new package code before anyone has read it.
Where the runner lives therefore matters more than how fast it is.

## Decision

`check.yaml` and `publish.yaml` run on my own runner on my NixOS server, under the
label `forgejo-runner`. It is registered for my Codeberg user, so all my repos can
use it. Until the server is ready, checks and deploys wait.

The runner has to meet these rules:

- Every job runs in its own container, without privileged mode, without host
  folders and without access to Docker itself.
- Jobs reach the internet, but no other machine in my network. This is tested from
  inside a job container before the runner goes online.
- CPU, memory and run time are limited.

Renovate stays on Codeberg's lazy runner, as decided in
[0001](0001-renovate-on-codeberg.md). A weekly job can wait, and the bot's token
stays off my server.

Rejected:

- **Codeberg's normal runners.** They start sooner than the lazy ones, but how soon
  depends on everyone else's jobs. They are the fallback when my runner is off.
- **A runner on the NAS.** It would run unreviewed code next to the data and the
  backups.

## Consequences

- Checks and deploys start within seconds, but only while my server is up. It is
  one more service to maintain.
- Anyone who can write to one of my repos can run code on the server. Pull requests
  from everyone else wait for my approval, and I approve them once, never always.
- A job that breaks out of its container lands on the server. The network rule
  limits the damage, but the server shouldn't hold anything I can't lose.
- What to do when the runner is off is in the [README](../README.md#the-runner).
