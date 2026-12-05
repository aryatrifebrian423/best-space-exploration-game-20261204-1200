# Starfall Frontier: 3 systems, 9 worlds, 5 resources — chart the frontier before the light dies

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/aryatrifebrian423/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/aryatrifebrian423/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A complete, original 2D top-down space exploration game. Pilot the survey ship
**Kestrel** across **3 star systems**, burn fuel to hop between **9 named worlds**,
scan for **5 resources**, land to survey named sites, and log every discovery —
before the 30-day expedition clock runs out. Three named threats hunt the dark
between the stars: the **Void Reavers**, the **Ashen Storm**, and the
**Leviathan of Hollow Star**.

## How to play

- **Move:** WASD or arrow keys — thrust with real drift; space never slows you down.
- **Select a world:** click it on the star map. **Hop:** press Enter or the HOP button (costs fuel by distance).
- **Scan:** F — a pulse reveals nearby worlds and what they hold (2 fuel).
- **Land & survey:** fly close to a world and press L; work its 3 named sites to chart it.
- **Upgrades:** U — Extended Tanks, Deep Scanner, Shield Plating, Ion Thrusters, Expanded Hold.
- **Pause:** P. **Mute:** M. **Restart:** R after the run ends.

## The three systems

| System | Star | Worlds | Hazard |
| ------ | ---- | ------ | ------ |
| Ember Reach | Ember Prime | Cinderfall, Pyralis, Ashen Relay | the Ashen Storm |
| the Veiled Belt | Veilstar | Mirehold, Vessk, SS Halcyon | Belt Static |
| Hollow Star | The Hollow Star | Tempest-9, Frostmere, The Maw | the Leviathan |

## Win / lose

- **Win:** survey all 9 worlds and complete the Frontier Chart before Day 30 ends.
- **Lose:** run out of fuel and drift stranded, or let Day 30 end with worlds uncharted.

## Resources

Helium-3, Titanium, Xenocrystals, Water Ice and Relic Data — each with a use
(fuel, hull, jump lenses, life support, precursor archives) and a credit value.
Surveys pay credits; credits buy upgrades; upgrades change real numbers.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Pure standard library, no dependencies, no network requests: `game/` is static
files (vanilla JS modules + canvas), and `main.ts` hands the game in with the
kit's vendored `vendor/makefun-game.ts`.
