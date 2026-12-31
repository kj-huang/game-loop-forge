# Paper Span

A river, a truck and a small budget. You draw a bridge, press play and watch what breaks. Each collapse shows you where the load went, and the next bridge is better for it.

**For:** People who like to tinker alone and then show somebody  
**Players:** 1  
**Session:** Twenty minutes, one or two rivers

## Loops

- **Build and break** (moment to moment): Draw → Press play → Get the truck across (if possible) → again
- **One sitting** (one session): Build and break ×6 → again
- **The atlas** (long term): Go back for the medal → again

```mermaid
flowchart LR
  r_try(["Tries this sitting"])
  r_insight(["What you have worked out"])
  r_river(["Rivers crossed"])
  r_spare(["Budget left over"])
  r_medal(["Under-budget medals"])
  a_draw["Draw"]
  r_try --> a_draw
  a_test["Press play"]
  a_test --> r_insight
  a_cross["Get the truck across"]
  r_insight --> a_cross
  a_cross --> r_river
  a_cross --> r_spare
  a_shave["Go back for the medal"]
  r_spare --> a_shave
  r_river -. needed .-> a_shave
  a_shave --> r_medal
```

## Actions

### Draw

Lay beams and cables between the fixed points. Every piece has a price.

- **Costs:** 1 Tries this sitting
- **Choice:** Wood is cheap and bends, steel is strong and eats the budget, cable only pulls.
- **Feedback:** The price ticks up beam by beam, and the bar turns red when you pass the budget.

### Press play

Let the truck drive. The bridge holds or it does not, and either way you learn something.

- **Gives:** 1 to 2 What you have worked out
- **Feedback:** Every beam shades from green to red as the load moves across, and the one that snaps is shown again slowly.

### Get the truck across

Use what the failures showed you to build the bridge that holds.

- **Costs:** 3 What you have worked out
- **Gives:** 1 Rivers crossed, 0 to 2 Budget left over
- **Choice:** Hand in the bridge that works, or take it apart again to shave the price.
- **Feedback:** The truck reaches the far bank, a flag goes up and the final price is stamped on the bridge.

### Go back for the medal

Return to a river you have crossed and cross it again for much less.

- **Needs:** 2 Rivers crossed
- **Costs:** 4 Budget left over
- **Gives:** 1 Under-budget medals
- **Choice:** Polish an old bridge, or move on to the next river while the idea is fresh.
- **Feedback:** Your new price appears next to your old one, and next to what the cheapest known bridge cost.

## Rules

### Setting up

1. Each river gives fixed anchor points, a vehicle and a budget. The first river can be crossed with five straight beams.

### Playing

1. You **Draw**, then **Press play**. You may **Draw** and **Press play** as often as you like, and nothing is lost when a bridge falls.

### Limits

1. A bridge that costs more than the budget may be tested and cannot be handed in. What a handed-in bridge leaves unspent counts as **Budget left over**.

### Winning

1. The atlas is complete at 30 **Rivers crossed**. The 30 **Under-budget medals** are for those who want them.

### Looking after the player

1. There are no lives, timers or penalties. Every bridge you ever handed in is kept, and the game never asks you to come back.

## The player's journey

### Discovery

Someone sees a short clip of a ridiculous bridge that works anyway.

- **Open question:** Raise a question that only playing can answer.

### Onboarding

The first bridge holds on the first or second try.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

Each new river brings one new material or one new kind of vehicle.

- **New verb:** Progress unlocks a new thing to do, where most games hand out a bigger number.

### Endgame

Players build rivers for each other.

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
| Press play | 1 | 5.8 |
| Get the truck across | 1 | 2.9 |
| Go back for the medal | 2 | 0.6 |

- `atlas-done` (win) comes true in 100% of plays, typically in session 10.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One sitting | An idea for the bridge that fell down yesterday, usually arriving while doing something else. | Draw | 100% |
| The atlas | A friend's price for the same river, shown on the level map. | Go back for the medal | 62% |

- 57% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more What you have worked out, Rivers crossed, Budget left over, Under-budget medals than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who builds six bridges a sitting: holds

- The rule "atlas-done" comes up in 100% of plays, wanted 90% to 100%
- The rule "atlas-done" first comes up in session 10, wanted 8 to 12
- "Go back for the medal" first comes up in session 2, wanted 1 to 5
- 0% of plays run out of things to do, wanted none

### Someone with time for two builds a sitting: holds

- The rule "atlas-done" comes up in 0% of plays, wanted 0%
- "Rivers crossed" at the end: 20, wanted 15 to 25
- 0% of plays run out of things to do, wanted none

## Decided on purpose

- **A loop does not feed itself** (`open-loop`, the-atlas). A medal makes the next medal no cheaper. What changes is how well the player builds, and a file of amounts cannot hold that.

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
