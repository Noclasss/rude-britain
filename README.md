# Rude Britain?

Real UK place, or made up? Britain has villages called Bell End, Wetwang, Upper Dicker and Pratt's Bottom. This game mixes real ones with invented ones like Nether Fumbling and Much Fondling, and asks you to tell them apart. Real places are then pinned on a map of the UK.

**Play:** https://noclasss.github.io/rude-britain/

Cheeky, not crude: names were picked to be innuendo-level, with no real swear words.

## How it works

- **Daily game.** Everyone gets the same 10 names each day, and a new set starts at local midnight. Each day has 4 or 5 real places; the rest are fake.
- **Real or Fake.** Pick one for each name (keys: R, F, Enter for next). A real place shows its spot on the map; a fake shows "Nowhere. We made this one up."
- **One game counts per day.** Your first game goes on today's leaderboard. After that you can practise with random names, which aren't posted.
- **Sharing.** "Copy score" copies the date, score and a ✓ ✗ pattern, with no names, so it doesn't spoil the day's answers.

## Where the names come from

- **Real places** (`uk.rows`): each one is in [OpenStreetMap](https://www.openstreetmap.org) under that exact name, as a village, hamlet, town, suburb, locality, island or hill. Each row is `[OpenStreetMap id, name, "county, nation", lat, lon, more than one place shares this name]`. Checked in December 2026.
- **Fakes** (`fakes.txt`): invented. Each one was checked against OpenStreetMap (no UK feature has a name containing it) and Wikipedia (no article title contains it).
- **Map** (`united-kingdom.geojson`): county and council area outlines from [click_that_hood](https://github.com/codeforgermany/click_that_hood).

Map and place data © OpenStreetMap contributors, under the [Open Database Licence](https://www.openstreetmap.org/copyright).

## Files

| File | What it is |
|---|---|
| `index.html` | The built game. GitHub Pages serves this. |
| `game.html` | The page template that `index.html` is built from. |
| `uk.rows`, `fakes.txt` | The real and fake names. |
| `build.mjs` | Builds `index.html` and checks the data is sane. |
| `firebase-config.js` | Public Firebase settings for the leaderboard. |
| `firestore.rules` | Leaderboard security rules, shared with the Lake Names, Eh? game. |

## Changing the names

1. Edit `uk.rows` or `fakes.txt`. For a new real place, look it up on openstreetmap.org and copy its id (like `node/2770007724`), county, nation and coordinates.
2. Run `node build.mjs`. It rebuilds `index.html` and stops if a row looks wrong, a place falls off the map, or a fake matches a real name.
3. Commit and push. Changing the name lists changes which names fall on which day.

## Leaderboard

The leaderboard uses the same Firebase project as [Lake Names, Eh?](https://github.com/Noclasss/lake-names-eh) (`lake-names-eh`, free Spark plan), with its own list, `ukscores`. Players sign in anonymously and type a name after the daily game. The board shows today's scores only. A copy of the game on a Claude artifact page uses Claude's own shared database and Claude account names instead.

**Security**

- `firestore.rules` lets each browser write only its own entry, once per day, with a score from 0 to 10, a name of 1 to 24 characters and today's date. Nobody can edit others' entries or delete entries. Anyone can read the board. Only the `scores` and `ukscores` lists exist.
- The API key in `firebase-config.js` is meant to be public, like all Firebase web keys. It is restricted in Google Cloud to `https://noclasss.github.io/*` and localhost, and to Firebase services only.
- Names are shown as plain text, never as HTML.
- To remove a bad entry, delete it in the Firebase console under Firestore → `ukscores`.
- Limits: someone could clear their browser and post a second score under a new name.
