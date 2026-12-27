# Architecture decision records

Short notes on decisions that shape this project: what was decided, why, and
what follows from it. They answer "why is it like this?" months later.

| #    | Decision                                                                      | Status   |
| ---- | ----------------------------------------------------------------------------- | -------- |
| 0001 | [Update dependencies with Renovate on Codeberg](0001-renovate-on-codeberg.md) | Accepted |
| 0002 | [Release by date with git-cliff](0002-date-based-releases.md)                 | Accepted |
| 0003 | [Check and publish on my own runner](0003-own-runner.md)                      | Accepted |

## When to write one

Write a record when a decision is hard to reverse, or when anyone would ask "why?"
about it in a year. Skip it for anything a commit message explains well enough.

## How to add one

1. Copy the template below to `adr/NNNN-short-name.md`, using the next free
   number.
2. Keep it to one page and one decision. Say what was rejected, and why.
3. Add it to the table above.

A decision from the past can be added at any time. It gets the next free number
and the date the decision was made.

## How to change one

Don't rewrite an accepted record. Write a new one, and set the status of the old
one to `Superseded by [NNNN](NNNN-short-name.md)`.

## Template

```markdown
# NNNN: Short title

- Status: Proposed | Accepted | Rejected | Superseded by [NNNN](NNNN-short-name.md)
- Date: YYYY-MM-DD

## Context

What is the situation, and what makes this a decision?

## Decision

What do we do? What did we reject, and why?

## Consequences

What gets easier, what gets harder, and what has to be watched?
```
