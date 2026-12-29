# Technical audit, 29 December 2026

**Purpose and users.** A small artificial-life world to watch and play with; one shared by everyone, one of your own. It is not a scientific model of an ecosystem.

**Strengths.** One file without dependencies. Seeded, so a saved copy has exactly one future. A test of the balance between species. A shared world without a server.

**Compared with others.** [Orb.Farm](https://orb.farm) and [Sandspiel](https://sandspiel.club) offer richer play by hand; Lenia and similar work explores the rules themselves. The shared world that keeps living while nobody watches is what is different here.

## Found and fixed

| Severity | Finding | Fix |
|---|---|---|
| High | Copies reached 8 hours ahead, but GitHub started the two-hourly runs 3.7 to 12.3 hours apart (14 runs, 25 to 29 December). Three pauses were longer than 8 hours: the world ran out, and viewers drifted apart | Copies reach 24 hours ahead |
| Medium | After such a pause the run went back to the backup, which is the first copy of the run before. A disaster or rain granted since then was undone | It continues from the last published copy; the backup is only for a site that cannot be reached |
| Medium | The balance test was random, so a failure could not be repeated, and it ran nowhere automatically | Seeds; three of them on every push, with the parts side by side |
| Medium | `world.js`, which writes the world everyone sees, had no test | `test-world.js` |
| Low | A damaged save in a full browser storage stopped the page | The new world starts anyway |

Tested with seeds 1 to 6: no species needed rescuing.

## Open

- Following an animal and making rain need a mouse or finger. The disasters, sound and history work with the keyboard.
- `Math.sin` and the like may round differently in different browsers, so a view can drift within ten minutes; it is corrected at the next copy.
- A run now computes a day instead of 8 hours, so it takes about three times as long (it took 2 to 4 minutes).
