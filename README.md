# Lunar Trail

A short browser game about building the first base on the Moon. You make ten decisions that real mission planners face, from choosing a landing site to deciding what the base becomes, and get a score at the end.

It is meant to teach how missions like NASA's Artemis could live off the land: ice for water, oxygen from dust, power through the lunar night, and shelter from radiation.

This is an independent project. It is not affiliated with or endorsed by NASA.

## Play

There are two layouts of the same game:

- `index.html` is the **full-scene** layout: the Moon fills the screen and the decisions sit in a console along the bottom. It has a phone layout and is the one that opens by default.
- `classic.html` is the **classic** layout: a picture strip on top with panels underneath.

Open either file in any modern browser. There is nothing to install and no build step: each layout is one self-contained file.

To put it online for free with GitHub Pages:

1. In this repository, open **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose the `main` branch and the `/ (root)` folder, then save.
4. After a minute, the game is live at `https://<your-username>.github.io/<repository-name>/`, and the classic layout at the same address followed by `classic.html`.

## How the game works

- **Setup.** Enter your initials and a mission name, pick a background (Agency Director, Chief Engineer or Lead Scientist), and choose the daily mission or free play.
- **Crew.** Name your four astronauts: pilot, geologist, doctor and engineer. Each gives a bonus while they are on the Moon.
- **Cargo.** Pack your lander with spare parts, extra supplies, batteries, a storm shelter kit, medical supplies, a backup radio and seeds. Each costs money and mass, and the lander holds about half of what is on offer. No item can be taken in a quantity that could not be useful.
- **Eight phases.** Landing, power, water, air, shelter, food, industry, and the future of the base. Each offers three choices with their costs and effects shown up front.
- **Situations and surprises.** Between phases the game draws situations (a solar storm, a moonquake, a stuck rover, the lunar night) and surprise events (a delayed cargo lander, a budget hearing, an eclipse) from pools, so no two missions are the same.
- **Seven stats.** Budget, crew, supplies, independence from Earth, science, public support and mission day.
- **Losing.** The mission ends early if the money runs out, supplies hit zero, or fewer than two astronauts remain.
- **Ending.** A three-question bonus round, then a recap: score and rank, what went wrong and what went right, a tip, badges, a comparison with current plans for missions like Artemis, and buttons to share the result or save it as an image.
- **Science layer (optional).** Every machine and hazard has a tech file: the real hardware, how it works, the chemical reaction, key numbers marked as measured, lab test, estimate or design goal, readiness, and a source. Explorer level keeps them one tap away; Engineer level shows them as you play and draws the bonus round from them. Files you find are saved to a lab notebook on the device.
- **Daily mission.** Everyone who plays on the same day (UTC) gets the same situations, surprises and dice rolls, so scores are comparable.

## Leaderboard

Scores are saved on the device in the browser's local storage, arcade style, by initials. No names, emails or other personal data are collected.

The file also contains code for a shared leaderboard that only works when the game runs inside Claude. On GitHub Pages that part is skipped automatically. A shared leaderboard for the public version would need a small backend.

## Accuracy

Each decision ends with a "Mission fact". These are based on public sources, including NASA technical reports and mission results, but they have not been reviewed by a subject expert. Please check them before using the game in a classroom or museum, and open an issue if you find a mistake.

## Project layout

```
index.html     Full-scene layout: page, styles, game data and pixel-art renderer
classic.html   Classic layout of the same game
README.md      This file
```

Inside each file, the game content lives in a few data tables: `CORE` (the eight phases), `SITS` (situations with choices), `EVENTS` (surprises), `CARGO`, `TECH` (the tech files), `QUIZ` and `NASA` (the real-plans comparison). Each choice has a `calc` function that returns its costs, effects, outcome text and fact, so adding content means adding an entry to a table.

## Credits

The format is inspired by Power Trail, a decision game about energy project development.
