# Teraryum

A digital terrarium: a small ecosystem that runs as a cellular automaton, in the spirit of Conway's Game of Life. Everything is in one HTML file with no dependencies.

## Run

Open `index.html` in a browser. Press **Space** to pause; reload for a new world.

## Rules

The world is a 240 × 150 grid whose edges wrap around. Cells are updated in random order, and each one only sees its eight neighbours.

| Cell | Behaviour |
| --- | --- |
| **Moss** (green) | Spreads into bare soil, faster where it is warm, moist and fertile. Uses up nutrients; withers in drought. |
| **Bug** (yellow) | Eats moss. Breeds when well fed, dies when it runs out of energy. Its droppings feed the soil. |
| **Hunter** (red) | Eats bugs, follows the same energy rules, and tramples moss as it walks. |
| **Fungus** (pale) | Grows where an animal starved, and enriches the soil around it before fading. |
| **Soil** (brown) | Empty ground. Darker means wetter and more fertile. |
| **Water** (blue) | Ponds in the lowest ground. Nothing can cross them. |

## Environment

- **Land:** every world gets its own terrain. Low ground holds ponds and stays moist; ridges are dry.
- **Weather:** showers soak a patch of ground, which then slowly dries out. Summers are drier.
- **Seasons:** moss grows slowly in winter, and the cold slows the animals' metabolism.
- **Nutrients:** moss takes them from the soil; droppings, fungus and slow weathering put them back.

If a species drops below 30, a small group may wander in. This is a safety net and should rarely be needed.

The bar below the terrarium shows the share of the area each one covers, the number of animals alive, and the date. One step is one day, so a year lasts about 73 seconds. The date drives the seasons.

## Tuning

In `index.html`:

- `STEP_MS`: milliseconds per step. Higher is slower.
- `GROWTH`: how fast moss spreads.
- `ANIMAL`: `gain` is the energy from one meal, `breed` is the energy needed to reproduce.

Small changes can drive a species extinct. With Node.js installed, check the balance with:

```sh
node test.js
```

It simulates ten years and fails if any species is nearly extinct for more than 2% of them, or if the safety net was used more than five times. Runs are random, so repeat it a few times.
