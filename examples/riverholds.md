# Riverholds

You lead a river town from three workers and a hall to an army at the enemy keep, all in one sitting. Keep everyone busy, choose the moment to advance an age, and march before the other side is ready.

**For:** Adults who like planning under time pressure, alone against the computer or against friends  
**Players:** 1 to 4  
**Session:** One match, about 40 minutes

## Loops

- **Keep the town working** (moment to moment): Train a worker (if possible) → Gather food → Cut wood → Mine gold → again
- **Raise and march** (moment to moment): Raise soldiers (if possible) → Storm a keep (if possible) → again
- **One match** (one session): Keep the town working ×2 → Build a house (if possible) → Advance to the next age (if possible) → Raise and march ×2 → again
- **The ladder** (long term): Move up a rank → again

```mermaid
flowchart LR
  r_clock(["Minutes left"])
  r_worker(["Workers"])
  r_bed(["Free beds"])
  r_food(["Food"])
  r_wood(["Wood"])
  r_gold(["Gold"])
  r_age(["Age"])
  r_army(["Army"])
  r_star(["Stars"])
  r_rank(["Rank"])
  a_train-worker["Train a worker"]
  r_food --> a_train-worker
  r_bed --> a_train-worker
  a_train-worker --> r_worker
  a_farm["Gather food"]
  r_clock --> a_farm
  a_farm --> r_food
  r_worker -. boosts .-> a_farm
  a_chop["Cut wood"]
  r_clock --> a_chop
  a_chop --> r_wood
  r_worker -. boosts .-> a_chop
  a_mine["Mine gold"]
  r_clock --> a_mine
  a_mine --> r_gold
  r_worker -. boosts .-> a_mine
  a_mine -. may cost .-> r_worker
  a_build-house["Build a house"]
  r_wood --> a_build-house
  a_build-house --> r_bed
  a_advance["Advance to the next age"]
  r_food --> a_advance
  r_gold --> a_advance
  a_advance --> r_age
  a_muster["Raise soldiers"]
  r_food --> a_muster
  r_gold --> a_muster
  r_wood --> a_muster
  r_bed --> a_muster
  a_muster --> r_army
  r_age -. boosts .-> a_muster
  a_attack["Storm a keep"]
  r_army --> a_attack
  a_attack --> r_star
  a_promote["Move up a rank"]
  r_star --> a_promote
  a_promote --> r_rank
```

## Actions

### Train a worker

Pay food at the hall for one more worker, who takes a bed.

- **Costs:** 4 Food, 1 Free beds
- **Gives:** 1 Workers
- **Choice:** Food spent on a worker pays back for the rest of the match. The same food is one step closer to the next age.
- **Feedback:** The worker walks out of the hall and the income number goes up by one.

### Gather food

Send the workers to the fields, the herds and the river.

- **Costs:** 1 Minutes left
- **Gives:** 1 to 2 Food for each Workers
- **Choice:** Every worker on food is a worker who is not on wood or gold.
- **Feedback:** Workers carry sacks to the mill and the food count ticks up with each one.

### Cut wood

Send the workers into the forest.

- **Costs:** 1 Minutes left
- **Gives:** 1 Wood for each Workers
- **Choice:** Cut the trees by the town, which opens the wall, or walk further and keep the cover.
- **Feedback:** A tree falls with a crack and the edge of the forest moves back.

### Mine gold

Send the workers to a gold seam.

- **Costs:** 1 Minutes left
- **Gives:** 1 Gold for each Workers
- **Risk:** 15% chance to lose 1 Workers
- **Choice:** The seam by the town is safe and small. The one on the hill is rich, and raiders can reach it.
- **Feedback:** Carts roll in, or the alarm bell rings and a worker is gone.

### Build a house

Pay wood for a house with four beds.

- **Costs:** 8 Wood
- **Gives:** 4 Free beds
- **Choice:** A house now keeps the hall training. The same wood is half a stable.
- **Feedback:** The frame goes up in seconds and the bed count turns from red to white.

### Advance to the next age

Pay a large sum at once. The next age opens stronger soldiers and new buildings.

- **Costs:** 14 Food for each Age, 8 Gold for each Age
- **Gives:** 1 Age
- **Choice:** Advance early with a thin town, or grow first and arrive later with more behind you.
- **Feedback:** Every building changes its look at once, a horn sounds, and the other side is told.

### Raise soldiers

Pay for a group of soldiers, who take a bed. A later age makes the group stronger.

- **Costs:** 6 Food, 8 Gold, 6 Wood, 1 Free beds
- **Gives:** 2 Army for each Age
- **Choice:** Spears, horses or bows. Each beats one of the others and loses to the third, and you have seen only part of the enemy.
- **Feedback:** The group lines up outside the barracks and the army count goes up.

### Storm a keep

March on one of the enemy keeps. Opponents of a higher rank hold stronger keeps.

- **Costs:** 3 Army for each Rank
- **Gives:** 1 Stars (70% of the time)
- **Choice:** Attack now with what you have, or wait one more round while the other side grows too.
- **Feedback:** The gate breaks and the keep's flag comes down, or the army scatters and walks home.

### Move up a rank

Hand in stars after a match to play at the next rank, against stronger opponents.

- **Costs:** 2 Stars for each Rank
- **Gives:** 1 Rank
- **Choice:** Move up as soon as you can, or stay one more match where the keeps are weaker.
- **Feedback:** Your banner gains a stripe and the next opponent's name appears.

## Rules

### Setting up

1. Every match starts with a hall, 3 **Workers**, 2 **Free beds**, 4 **Food** and the first **Age**. The map beyond the town is dark.

### Playing

1. Everything happens at once and nobody waits for a turn. While the town works you may **Train a worker**, **Build a house**, **Advance to the next age**, **Raise soldiers** and **Storm a keep** whenever you can pay.
2. Spears beat horses, horses beat bows and bows beat spears, each at double strength. A scout shows what the other side has raised.

### Limits

1. Each worker and each group of soldiers needs a **Free beds**. A town holds 20 **Workers** at most.
2. There are four ages. To **Advance to the next age** you pay 14 **Food** and 8 **Gold** for each **Age** you have reached, and nobody skips one.

### Scoring

1. Your **Rank** is your standing. You are matched with opponents of the same rank.

### Ending

1. The match ends when **Minutes left** reaches 0. Whoever took more keeps wins it.

### Looking after the player

1. A lost match takes no **Stars** and no **Rank**. A match against the computer can be paused and saved, and every result screen offers to stop for the day.

## The player's journey

### Discovery

The first screen is three workers by a river and a dark map. The player sends one of them somewhere before reading anything.

- **Toy first:** Before any rules, hand over something that is pleasant to poke at.

### Onboarding

In the first match the player reaches the second age and sees the whole town change.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player starts to plan the first ten minutes before the match begins.

- **Many routes:** Every goal can be reached in at least two different ways.

### Endgame

At a rank that holds, the player tries the openings they used to think were wrong.

- **Mastery marks:** Optional, harder ways to do something the player can already do.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 0 | `░░░░░░░░░░` |
| Development & Accomplishment | 8 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | 7 | 10 | `██████████` |
| Ownership & Possession | – | 4 | `████░░░░░░` |
| Social Influence & Relatedness | – | 3 | `███░░░░░░░` |
| Scarcity & Impatience | 6 | 10 | `██████████` |
| Unpredictability & Curiosity | – | 9 | `█████████░` |
| Loss & Avoidance | – | 3 | `███░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 20 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Train a worker | 1 | 12.4 |
| Gather food | 1 | 14 |
| Cut wood | 1 | 14 |
| Mine gold | 1 | 14 |
| Build a house | 1 | 6 |
| Advance to the next age | 1 | 2.4 |
| Raise soldiers | 1 | 5.5 |
| Storm a keep | 1 | 2.2 |
| Move up a rank | 1 | 0.2 |

- `time-up` (end) ends 100% of sessions.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One match | The player sits down with forty minutes free. The menu shows the last match's town and the next opponent, and the game sends no messages. | Gather food | 100% |
| The ladder | The result screen shows how many stars the next rank still needs. | Move up a rank | 24% |

- 23% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Stars, Rank than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who keeps the hall training and follows the plan: holds

- "Advance to the next age" comes up 2.4 times per session, wanted 2 to 3
- "Storm a keep" comes up 2.2 times per session, wanted 1.5 to 3
- "Rank" at the end: 6, wanted 5 to 7
- 0% of plays run out of things to do, wanted none

### Someone who forgets the optional things two times in five: holds

- "Train a worker" comes up 6.7 times per session, wanted 5 to 9
- "Rank" at the end: 4, wanted 3 to 5
- 0% of plays run out of things to do, wanted none

### Someone who never advances and attacks with what the first age gives: holds

- "Rank" after session 2: 2, wanted 2 to 3
- "Rank" at the end: 4, wanted 3 to 4
- 0% of plays run out of things to do, wanted none

### Someone who never attacks: holds

- "Army" at the end: 32, wanted 15 to 45
- "Rank" at the end: 1, wanted 1
- 0% of plays run out of things to do, wanted none

### Someone who has to stop halfway through every match: holds

- "Rank" at the end: 2, wanted 2 to 3
- 0% of plays run out of things to do, wanted none

### What if a house held one bed?: holds

- "Train a worker" comes up 5.3 times per session, wanted 4 to 7
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
