# Lunar Trail

A short browser game about building the first base on the Moon. You make ten decisions that real mission planners face, from choosing a landing site to deciding what the base becomes, and get a score at the end. Along the way it shows how missions like NASA's Artemis could live off the land: ice for water, oxygen from dust, power through the lunar night, and shelter from radiation.

## Play

**[Play Lunar Trail](https://0x1r1s.github.io/lunar-trail/)** in any modern browser, on a computer or a phone.

There are two versions, chosen at the start:

- **Kids (8 to 12):** everything is written for young players, from the choices and outcomes to the facts, science cards and quiz. There is a bigger budget and smaller risks. Hurt astronauts rest and get better, and if you run out of money or supplies, Earth sends help (for a points penalty).
- **Teens and adults:** the full challenge. Astronauts can be sent home, and the mission ends if the money or supplies run out.

Science and public support pay out every phase, so investing early in discovery or outreach grows your income. Some systems work better together: a reactor makes the oxygen furnace and smelter cheaper, a greenhouse plus water recycling cuts supply use, and Moon bricks make every later building cheaper.

Scores are saved in your browser only. No personal data is collected.

## Working on the game

The game runs straight from these files, with no build step:

- `index.html`: the page layout and styles.
- `js/content.js`: phases, situations, surprises, cargo, crew and quiz. Most new content and fixes go here.
- `js/tech.js`: the tech files. `js/kids.js`: the kids version of all the text.
- `js/engine.js`: the rules, plus the balance knobs (launch window, penalties and so on).
- `js/game.js`: screens, sound and pixel art.
- `js/i18n.js` and `js/lang/`: translations (see below).

To check a change, run `npm test` (content, rules and balance checks, with no install needed) and `npm run test:browser` (plays full games in a browser, after `npm install`). Both also run on GitHub for every push.

To see how a change affects balance, run `node tools/simulate.js`. It plays thousands of games and prints win rates, average scores and how often each choice is picked. Add `--kids` for the kids version, or `--best 400` to measure how often each option is really the best one.

## Languages

The game plays in English, Spanish, French and German. It follows the browser's language, and players can pick another one (and turn sound on or off) under SETTINGS. The choice is remembered on that device.

The Spanish, French and German text was machine-translated and has not been checked by native speakers yet; the settings window says so. Corrections are welcome: each language is one file, `js/lang/es.js`, `js/lang/fr.js` or `js/lang/de.js`, with one line per English sentence. Shared terms are listed in `tools/i18n/glossary.md`.

The game code stays in English. `js/i18n.js` translates text as it appears on the page, one sentence at a time, with numbers and names replaced by `{0}` and `{n0}`. So when you change or add English text:

1. Run `node tools/i18n-keys.js --browser` to update the list of texts, `tools/i18n/keys.json`.
2. Run `node tools/i18n-keys.js --missing es` (and `fr`, `de`) to list what needs translating, and add those lines to the language file.
3. `npm test` fails if any language is missing a text or changes a placeholder, and `npm run test:browser` plays games in each language and fails on any text that is left in English.

To add a language, add it to `LANGS` in `js/i18n.js`, create `js/lang/<code>.js` the same way, and add it to the glossary.

## Accuracy

The "Mission facts" and tech files are based on public sources such as NASA technical reports, but no subject expert has reviewed them. If you find a mistake, please [open an issue](https://github.com/0x1r1s/lunar-trail/issues).

This is an independent project. It is not affiliated with or endorsed by NASA. The format is inspired by Power Trail, a decision game about energy project development.
