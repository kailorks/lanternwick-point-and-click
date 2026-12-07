# Lanternwick

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kailorks/lanternwick-point-and-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kailorks/lanternwick-point-and-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**A point and click tale of the last ferry home.** It is the Night of Returning in the canal town
of Lanternwick, and every lamp is lit but one: the harbor lamp. Until it burns, Ansel the old
heron ferryman will not cast off into the fog. Pip, a girl in a wide straw hat and a long red
scarf, sets out to light it.

![The dock](screenshots/1-dock.jpg)

## What is in it

- **Three painted scenes**: Lanternwick Dock, Brindle's Teahouse and the Bell Tower, every
  backdrop painted at run time in layered gradients, brush dabs and lamp glows (no image files).
- **A cast that reads by silhouette**: Pip, Ansel the heron, Brindle the tea-toad, Mossy the cat
  and a swarm of glow-moths.
- **Story puzzles**: fish driftwood out with a boathook, light Brindle's stove, choose how Ansel
  takes his tea (his mug says it), bait a jar with honey cake for the moths, open the lamp hatch
  with his key and set the moths free inside.
- **Try anything on anyone**: offer Ansel, Brindle or Mossy whatever is in the satchel and each
  answers in character (Mossy is insulted by tea; offer Ansel a honey cake after the honeyed tea and
  he has words). Right click anything for a closer look: the Margaret, the festival lanterns, the
  townsfolk waiting on the far quay.
- **Townsfolk who remember**: every character keeps a memory of what Pip did. Bring Ansel honey and
  he sends it back, and mentions it when you return; ring the tower bell and he heard it; pet Mossy
  and Ansel notices she trusts you. A gold notice says so each time ("Ansel will remember that."),
  Pip's journal (J) lists what each of them remembers, and the ending card sums it up.
- **Feel**: the cursor changes to say what answers back (talk, take, use, look, exit, or the item
  in hand) with a label naming the action; hold Space to tag every hotspot; dialogue types out and
  skips on click; double-click an exit to skip the walk; H gives a hint from Pip; the game saves
  itself after every step.
- **Sound**: footsteps, chimes, the bell, the fire, a purr and a music-box tune over lapping water,
  all synthesized with WebAudio.

## Controls

| Input | Does |
| --- | --- |
| Left click | walk, talk, take, use; on the satchel, pick up an item (click another item to combine) |
| Right click (or Shift-click, or a long press) | look closer; drop the item in hand |
| Space | finish a line, or hold to show every hotspot |
| 1-6 | pick an item, or a reply |
| J | Pip's journal: tonight's tasks and what everyone remembers |
| H | a hint, in Pip's words |
| M | sound on or off |

## Run it

```sh
node serve.ts            # then open http://localhost:8080
```

```sh
node tools/playtest.mjs  # plays the whole story in headless Chrome with real clicks
node tools/shoot.mjs     # renders the screenshots from the game's ?shot= scenes
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source map

| File | Job |
| --- | --- |
| `game/src/main.js` | boot, the game object, click routing, frame loop |
| `game/src/story.js` | every puzzle and line of the script; reads and writes character memory |
| `game/src/state.js` | the save: inventory, flags, memory; localStorage |
| `game/src/dialogue.js` | the conversation queue: lines, choices, actions |
| `game/src/scenes/*.js` | each scene's backdrop painter, live props and hotspots |
| `game/src/actors.js` | Pip, Ansel, Brindle, Mossy and the moths |
| `game/src/items.js` | item names, descriptions and icon painters |
| `game/src/paint.js` | painterly helpers: glows, brush strokes, grain, reflections |
| `game/src/walk.js` | walking and depth scale |
| `game/src/audio.js` | synthesized sound and music |
| `game/src/ui/*.js` | top bar, satchel, speech panel, cursor, hotspot marks, journal, memory notice |
| `game/src/screens.js` | title and ending |
| `game/src/shots.js` | the screenshot scenes |
| `main.ts` | the hand-in: checks the screenshots against the judge's gate, copies the game, writes the dossier |
| `tools/playtest.mjs`, `tools/shoot.mjs` | the real-click playthrough and the screenshot renderer |

Original idea, art, names, sound and music. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
