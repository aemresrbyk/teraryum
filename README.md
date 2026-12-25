# Teraryum

A digital terrarium: a small ecosystem that runs as a cellular automaton, in the spirit of Conway's Game of Life. Everything is in one HTML file with no dependencies.

## Run

Open `index.html` in a browser. Press **Space** to freeze the view. **New world** starts over from Year 0.

## Watching and meddling

- **Click an animal** to follow it. A card shows its generation, age, young, energy and genes; the dashed ring is how far it sees. Escape or a click on open ground lets it go.
- **Hold or drag** on the terrarium to make rain.
- **History** charts populations and average genes since the world began. Hover to read past values. Older history is kept in less detail.

## Time

The terrarium follows the real clock. It begins at Year 0, January 1, and one of its years lasts one real month, so one of its days takes about two hours. Animals act once a second.

It keeps going while the page is closed: the world is saved in the browser (`localStorage`), and on opening it simulates the time it missed. Up to three hours are replayed step by step. Longer absences are squeezed into about 10,800 steps, which takes under a minute; the date and seasons are exact, but the animals live through fewer generations than they would have live. Clearing the browser's site data deletes the world, and each browser has its own.

## Rules

The world is a 240 × 150 grid whose edges wrap around. Cells are updated in random order, and only animals see beyond their eight neighbours.

| Cell | Behaviour |
| --- | --- |
| **Moss** (green) | Spreads into bare soil, faster where it is warm, moist and fertile. Uses up nutrients; withers in drought. |
| **Bug** (lime to orange) | Eats moss, flees from hunters it can see. Thick moss hides it. Breeds when well fed, dies when it runs out of energy. Its droppings feed the soil. |
| **Hunter** (pink to red) | Chases and eats bugs, rests after a meal, follows the same energy rules, and tramples moss as it walks. |
| **Fungus** (pale) | Grows where an animal starved, and enriches the soil around it before fading. |
| **Soil** (brown) | Empty ground. Darker means wetter and more fertile. |
| **Water** (blue) | Ponds in the lowest ground. Nothing can cross them. |

## Evolution

Each animal carries four genes from 0 to 100, passed to its young with small mutations. The table under the terrarium shows the averages.

| Gene | Benefit | Price |
| --- | --- | --- |
| **Speed** | Often moves twice in a step | Costs energy |
| **Sight** | Sees food and danger from further away | Costs energy |
| **Birth energy** | Young start with more energy | Breeds later |
| **Cold hardiness** | Loses less energy in winter | Overheats in summer |

Body hue shows speed, from lime (slow) to orange (fast) in bugs and from pink to red in hunters. Paler animals are hardier. In test runs bugs drift towards many weak young and hunters towards few strong ones.

## Environment

- **Land:** every world gets its own terrain. Low ground holds ponds and stays moist; ridges are dry.
- **Weather:** showers soak a patch of ground, which then slowly dries out. Summers are drier.
- **Seasons:** moss grows slowly in winter, and the cold slows the animals' metabolism.
- **Nutrients:** moss takes them from the soil; droppings, fungus and slow weathering put them back.

If a species drops below 30, a small group may wander in. This is a safety net and should rarely be needed.

The bar below the terrarium shows the share of the area each one covers, the number of animals alive, and the date. The date drives the seasons.

## Tuning

In `index.html`:

- `YEAR_MS`: real time per terrarium year.
- `STEP_MS`: real time per step. Higher is slower.
- `MAX_CATCH_UP`: most steps spent on catching up.
- `GROWTH`: how fast moss spreads.
- `MUTATION`: how much genes change per generation. Higher evolves faster.
- `SIGHT_COST`, `HARDY_COST`, `BIRTH`: prices of the genes. Too cheap and a gene climbs to its limit.
- `ANIMAL`: `gain` is the energy from one meal, `breed` is the typical energy needed to reproduce; the birth energy gene scales it.

Small changes can drive a species extinct. With Node.js installed, check the balance with:

```sh
node test.js
```

It simulates a long winter, a long summer and twenty hurried years, and fails if any species is nearly extinct for more than 2% of the time, or if the safety net was used more than five times in a stage. Runs are random, so repeat it a few times.
