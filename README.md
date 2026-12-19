# Teraryum

A digital terrarium: a small ecosystem that runs as a cellular automaton, in the spirit of Conway's Game of Life. Everything is in one HTML file with no dependencies.

## Run

Open `index.html` in a browser. Press **Space** to pause; reload for a new world.

## Rules

The world is a 240 × 150 grid whose edges wrap around. Cells are updated in random order, and each one only sees its eight neighbours.

| Cell | Behaviour |
| --- | --- |
| **Moss** (green) | Spreads into neighbouring bare soil. |
| **Bug** (yellow) | Eats moss. Breeds when well fed, dies when it runs out of energy. |
| **Hunter** (red) | Eats bugs, follows the same energy rules, and tramples moss as it walks. |
| **Soil** (brown) | Empty ground. |

Now and then a random newcomer appears, so an extinct species has a chance to return.

The bar below the terrarium shows the share of the area each one covers, the number of animals alive, and the date. One step is one day, so a year lasts about 73 seconds. The date is only a counter; there are no seasons.

## Tuning

In `index.html`:

- `STEP_MS`: milliseconds per step. Higher is slower.
- `ANIMAL`: `gain` is the energy from one meal, `breed` is the energy needed to reproduce.

Small changes can drive a species extinct. With Node.js installed, check the balance with:

```sh
node test.js
```

It simulates 4,000 steps and fails if any species is missing or nearly extinct for more than 10% of them. Runs are random, so repeat it a few times.
