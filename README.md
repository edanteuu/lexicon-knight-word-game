# Lexicon Knight

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/edanteuu/lexicon-knight-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/edanteuu/lexicon-knight-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A complete, original word game that runs offline in a desktop browser
from static files. No network, no downloads, no build step.

**Spell a word. Your knight walks it — and leaves embers. 24 chambers
in 4 acts · 24 Guardians with letter weaknesses and armor shields ·
246,614-word lexicon · ember chains (🔥 up to ×3) · oath words ·
guardian counterattacks · verdict tiers (STEP → ♛ QUEST STRIKE) ·
star ratings · quest ranks**

The dictionary holds 246,614 English words of 3 to 15 letters, so a
real word you can trace is a word the knight can speak — from AAH to
15-letter QUEST STRIKEs. Word data is derived from SCOWL (Spell
Checker Oriented Word Lists), final lists up to level 80 (english,
american and british spellings), unioned with the quest's theme
words. SCOWL's collective work is Copyright 2000-2020 by Kevin
Atkinson; permission to use, copy, modify, distribute and sell the
word lists and the output created from them for any purpose is
granted without fee, provided the copyright notice appears in all
copies and supporting documentation (carried in
`game/src/lexicon-words.js`).

You are the Lexicon Knight. Each chamber is a 6×6 grid of letter tiles
guarded by a Guardian who fears one letter and wears three letter
shields. Trace a word across neighbouring tiles and the knight walks
that exact path, footprints and all: reach the green GATE to clear
the chamber, or strike the Guardian's health to zero. The struck
tiles stay glowing as embers — walk your next word through the fire
and the 🔥 ember chain multiplies the damage (×1.5, ×2, ×2.5, ×3);
miss the fire and the chain cools. Words carrying the weakness
letter (marked ★) deal double damage; a word carrying a shield
letter cracks that shield for +15, and cracking all three leaves
the Guardian EXPOSED for +40. Longer words hit harder by tier — 3
letters a STEP, 4 a STRIDE ×1.25, 5 a CHARGE ×1.5, 6+ a ♛ QUEST
STRIKE ×2. Each chamber swears 3 oath words: spell one to keep the
oath for +10 damage and your move back. But the Guardian fights
back — after every 3rd word with no ★ letter it strikes back and
scrambles 3 tiles, and the pips under its card count it down. Every
chamber plants its oath words along a walkable path, so a winning
route always exists — finding the strongest, hottest one is the game.

## The quest

| Act | Chambers | Guardians |
| --- | --- | --- |
| Act I — The Outer Halls | 1–6 | Cinder Imp, Rime Warden, Briar Hag, Drowned Bell, Stone Warden, Blot Raven |
| Act II — The Deep Chambers | 7–12 | Forge Golem, Page Moth, Tempest Roc, Grave Keeper, Brine Widow, Hour Hand |
| Act III — The Serpent Court | 13–18 | Coil Matriarch, Glass Double, Crown Revenant, Maze Widow, Rust Harvester, Prism Leviathan |
| Act IV — The First Word | 19–24 | Ashen Judge, Lunar Librarian, The Wordsmith, Comet Herald, Hoard Wyrm, The First Word |

Guardian health climbs from 90 to 780 and move budgets from 8 to 14.
A quest map across the top of the panel tracks all 24 chambers.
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

Every strike answers with big feedback chips — damage first
(⚔ CHARGE −45), then steps walked, ★ weakness ×2, 🔥 CHAIN ×2, 🛡
shield cracked, ✓ oath kept — plus one short sentence with the
Guardian's remaining health and the moves left; ✕ verdicts name the
reason. The board answers too: glowing ember tiles with flame marks,
a 🔥 CHAIN badge while the chain burns, numbered path badges with an
arrowhead, the knight's fading footprints, a Guardian medallion
stamped with its ★ weakness letter, and damage popups. Tiles press
with rising tones, weakness strikes ring higher, and the Guardian
flashes when hit. Sound is synthesized Web Audio; art is
canvas-drawn storybook shading (beveled parchment tiles, torch-glow
backdrop, knight and Guardian silhouettes) with no image files.

## Screenshots

The cover shows Chamber 7 (Gilded Anvil) mid-duel with the ember
chain lit: glowing ember tiles, the 🔥 CHAIN badge, a cracked 🛡
shield, the quest map, and the verdict chips from a chained strike.
The others show Chamber 1 with a word traced through the embers
EMBER left, Chamber 13 the moment the Coil Matriarch strikes back,
and the chamber-cleared end screen with stars, oaths, shields and
best chain.

## Play it

Open `game/index.html` in a desktop browser, or serve `game/` with any
static server. To build the entry dossier, run `node main.ts` (Node
22); it copies `game/` and `screenshots/` to the output directory and
writes `dossier.json`.

Entry for the [make.fun bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — build a word game people want to play.
