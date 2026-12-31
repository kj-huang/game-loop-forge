# Poly Bridge

A reading of the loops in Poly Bridge. A gap, a vehicle and a small budget. You draw a bridge, start the simulation and watch what breaks. Each collapse shows you where the load went, and the next bridge is better for it. The numbers are a sketch for the simulator and are not the game's own.

**For:** People who like to tinker alone and then show somebody  
**Players:** 1  
**Session:** Twenty minutes, one or two levels

## Loops

- **Build and break** (moment to moment): Draw → Run the simulation → Solve the level (if possible) → again
- **One sitting** (one session): Build and break ×6 → again
- **The leaderboards** (long term): Rebuild it cheaper → again

```mermaid
flowchart LR
  r_try(["Tries this sitting"])
  r_insight(["What you have worked out"])
  r_river(["Levels solved"])
  r_spare(["Budget left over"])
  r_medal(["Cheaper rebuilds"])
  a_draw["Draw"]
  r_try --> a_draw
  a_test["Run the simulation"]
  a_test --> r_insight
  a_cross["Solve the level"]
  r_insight --> a_cross
  a_cross --> r_river
  a_cross --> r_spare
  a_shave["Rebuild it cheaper"]
  r_spare --> a_shave
  r_river -. needed .-> a_shave
  a_shave --> r_medal
```

## Actions

### Draw

Lay beams and cables between the fixed points. Every piece has a price.

- **Costs:** 1 Tries this sitting
- **Choice:** Wood is cheap and weak, steel is strong and eats the budget, cable and rope only pull.
- **Feedback:** The price ticks up beam by beam, and the bar turns red when you pass the budget.

### Run the simulation

Let the vehicles drive. The bridge holds or it does not, and either way you learn something.

- **Gives:** 1 to 2 What you have worked out
- **Feedback:** Every piece shades towards red as the load moves across, and you see which one snaps first.

### Solve the level

Use what the failures showed you to build the bridge that holds.

- **Costs:** 3 What you have worked out
- **Gives:** 1 Levels solved, 0 to 2 Budget left over
- **Choice:** Hand in the bridge that works, or take it apart again to shave the price.
- **Feedback:** The vehicle reaches the flag on the far side and the final cost is shown against the budget.

### Rebuild it cheaper

Return to a level you have solved and solve it again for much less.

- **Needs:** 2 Levels solved
- **Costs:** 4 Budget left over
- **Gives:** 1 Cheaper rebuilds
- **Choice:** Polish an old bridge, or move on to the next level while the idea is fresh.
- **Feedback:** Your new cost moves you up the leaderboard for that level.

## Rules

### Setting up

1. Each level gives fixed anchor points, its vehicles and a budget. The first can be solved with a few straight pieces of road.

### Playing

1. You **Draw**, then **Run the simulation**. You may **Draw** and **Run the simulation** as often as you like, and nothing is lost when a bridge falls.

### Limits

1. A bridge that costs more than the budget may be tested and cannot be handed in. What a handed-in bridge leaves unspent counts as **Budget left over**.

### Winning

1. The campaign is counted here as 30 **Levels solved**. The **Cheaper rebuilds** are for those who want them.

### Looking after the player

1. There are no lives or penalties, and a failed bridge costs nothing.

## The player's journey

### Discovery

Someone sees a short clip of a ridiculous bridge that works anyway.

- **Open question:** Raise a question that only playing can answer.

### Onboarding

The first bridge holds on the first or second try.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

New worlds bring new materials and vehicles, such as hydraulics and boats that need the bridge to open.

- **New verb:** Progress unlocks a new thing to do, where most games hand out a bigger number.

### Endgame

Players build levels for each other in the sandbox and share them.

- **Player-made content:** Veterans make levels, cards or challenges for other people.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 1 | `█░░░░░░░░░` |
| Development & Accomplishment | 6 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | 9 | 10 | `██████████` |
| Ownership & Possession | – | 2 | `██░░░░░░░░` |
| Social Influence & Relatedness | – | 4 | `████░░░░░░` |
| Scarcity & Impatience | 5 | 5 | `█████░░░░░` |
| Unpredictability & Curiosity | – | 8 | `████████░░` |
| Loss & Avoidance | – | 0 | `░░░░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 20 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Draw | 1 | 5.8 |
| Run the simulation | 1 | 5.8 |
| Solve the level | 1 | 2.9 |
| Rebuild it cheaper | 2 | 0.6 |

- `atlas-done` (win) comes true in 100% of plays, typically in session 10.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One sitting | An idea for the bridge that fell down yesterday, usually arriving while doing something else. | Draw | 100% |
| The leaderboards | A friend's cost for the same level on its leaderboard. | Rebuild it cheaper | 62% |

- 57% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more What you have worked out, Levels solved, Budget left over, Cheaper rebuilds than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who builds six bridges a sitting: holds

- The rule "atlas-done" comes up in 100% of plays, wanted 90% to 100%
- The rule "atlas-done" first comes up in session 10, wanted 8 to 12
- "Rebuild it cheaper" first comes up in session 2, wanted 1 to 5
- 0% of plays run out of things to do, wanted none

### Someone with time for two builds a sitting: holds

- The rule "atlas-done" comes up in 0% of plays, wanted 0%
- "Levels solved" at the end: 20, wanted 15 to 25
- 0% of plays run out of things to do, wanted none

## Decided on purpose

- **A loop does not feed itself** (`open-loop`, the-atlas). A cheaper rebuild makes the next one no cheaper. What changes is how well the player builds, and a file of amounts cannot hold that.

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
