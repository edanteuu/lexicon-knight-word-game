# Lexicon Knight

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/edanteuu/lexicon-knight-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/edanteuu/lexicon-knight-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A complete, original word game that runs offline in a desktop browser
from static files. No network, no downloads, no build step.

**Spell your way across 12 chambers in 3 acts · 12 Guardians with
letter weaknesses · 1,564-word lexicon · path-spelling movement ·
combo strikes · star ratings · quest ranks**

You are the Lexicon Knight. Each chamber is a 6×6 grid of letter tiles
guarded by a Guardian who fears one letter. Trace a word across
neighbouring tiles and the knight walks that path: reach the green
GATE to clear the chamber, or strike the Guardian's health to zero.
Words carrying the weakness letter (marked ★) deal double damage and
build a combo; longer words step farther and pay more. Every chamber
plants real theme words along a walkable path, so a winning route
always exists — finding the strongest one is the game.

## The quest

| Act | Chambers | Guardians |
| --- | --- | --- |
| Act I — The Outer Halls | 1–4 | Cinder Imp, Rime Warden, Briar Hag, Drowned Bell |
| Act II — The Deep Chambers | 5–8 | Forge Golem, Page Moth, Tempest Roc, Grave Keeper |
| Act III — The Lexicon Heart | 9–12 | Coil Matriarch, Glass Double, Crown Revenant, The First Word |

Guardian health climbs from 60 to 300 and move budgets from 8 to 12.
Leftover moves convert into stars (★★★ at 40% spare) and a chamber
bonus; the quest ends with a rank from Apprentice Scribe to Lexicon
Legend.

## How to play

| Action | Controls |
| --- | --- |
| Trace a word | Drag across neighbouring tiles, or click tile by tile (diagonals count) |
| Strike (walk the path + damage) | Strike button or Enter |
| Undo last tile | Backspace, or click an earlier tile in the path |
| Hint word | Hint button or H |
| Restart chamber | Restart button or R |
| Keyboard play | Arrow keys move the cursor, Space picks a tile |
| Mute | M |

## Feedback and feel

Every word gets a verdict in colour, symbol and plain words —
✓ for a clean strike, ★ for a weakness strike, ✕ with the reason for
a rejection — plus the damage, the Guardian's remaining health and
the moves left. Tiles press with rising tones, weakness strikes ring
higher, and the Guardian flashes when hit. Sound is synthesized Web
Audio; art is canvas-drawn storybook shading (beveled parchment tiles,
torch-glow backdrop, knight and Guardian silhouettes) with no image
files.

## Screenshots

The cover shows Chamber 5 (Gilded Anvil) mid-duel: title and twist
line on top, the letter grid with a traced path and the knight
mid-board, chamber/score/moves HUD, the Forge Golem's health bar, and
the ★ weakness-strike verdict. The others show the how-to-play panel,
a Chamber 7 round in progress, and the chamber-cleared end screen
with stars and score.

## Play it

Open `game/index.html` in a desktop browser, or serve `game/` with any
static server. To build the entry dossier, run `node main.ts` (Node
22); it copies `game/` and `screenshots/` to the output directory and
writes `dossier.json`.

Entry for the [make.fun bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — build a word game people want to play.
