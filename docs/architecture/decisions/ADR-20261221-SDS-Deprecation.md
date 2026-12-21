---
status: "proposed"
date: 2026-12-21
decision-makers: Kristoffer & Vegard S.
---

# SDS Deprecation

## Context and Problem Statement

As SDS has become legacy for SD3 we need a plan on how and when to deprecate it.

## Decision Drivers

- Twice the maintenance
- Half the tech team as of January 1st 2027
- Slower builds and pipelines
- Larger code base and storage

## Considered Options

- 3 month window
- 6 month window
- 12 month window

## Decision Outcome

Chosen option: "3 month window", because this will give the teams some time to migrate on their own before nudging them in the right direction. With the packages deprecated they are still installable and usable but won't receive any bug fixes and will emit warnings on installation.

### Consequences

- Good, because consumers will be encouraged to migrate from SDS to SD3 which will form a unison design, this will lead to less work on the design system team.
- Bad, because the migration will have to happen rather fast and there will not be any bug fixes for SDS after 31st March 2027.
