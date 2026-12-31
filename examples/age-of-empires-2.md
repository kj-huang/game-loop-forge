# Age of Empires II

A reading of the loops in a one-against-one match of Age of Empires II. You start with a Town Centre and three villagers and climb through four ages against someone doing the same. Every villager you add helps to pay for the next, until the population limit stops you. The numbers are a sketch for the simulator and are not the game's own.

**For:** People who like to out-plan a friend in real time  
**Players:** 2 to 4  
**Session:** One match, about 40 minutes

## Loops

- **One minute** (moment to moment): Gather → Advance to the next age (if possible) → Train a villager (if possible) → Raise soldiers (if possible) → Attack (if possible) → again
- **One match** (one session): One minute ×40 → again

```mermaid
flowchart LR
  r_minute(["Minutes"])
  r_food(["Food"])
  r_villager(["Villagers"])
  r_age(["Age"])
  r_soldier(["Soldiers"])
  r_ground(["Ground taken"])
  a_gather["Gather"]
  r_minute --> a_gather
  a_gather --> r_food
  r_villager -. boosts .-> a_gather
  a_advance["Advance to the next age"]
  r_food --> a_advance
  a_advance --> r_age
  a_train-villager["Train a villager"]
  r_food --> a_train-villager
  a_train-villager --> r_villager
  a_raise-army["Raise soldiers"]
  r_food --> a_raise-army
  r_age -. needed .-> a_raise-army
  a_raise-army --> r_soldier
  r_age -. boosts .-> a_raise-army
  a_attack["Attack"]
  r_soldier --> a_attack
  a_attack --> r_ground
```

## Actions

### Gather

Every villager brings in one food.

- **Costs:** 1 Minutes
- **Gives:** 1 Food for each Villagers
- **Choice:** Send villagers to the sheep and berries next to the Town Centre, or to the deer and boar further out that feed more and can be raided.
- **Feedback:** The food counter ticks up once for each villager who walks back in.

### Advance to the next age

Pay a large sum to leave the Dark Age for the Feudal Age, then the Castle Age, then the Imperial Age. New buildings, units and technologies open each time.

- **Costs:** 25 Food for each Age
- **Gives:** 1 Age
- **Choice:** Advance now with a small village, or grow first and arrive later with more people.
- **Feedback:** A horn sounds for every player, and your buildings rebuild themselves in the style of the new age.

### Train a villager

Pay food for one more pair of hands.

- **Costs:** 5 Food
- **Gives:** 1 Villagers
- **Choice:** Every villager queued is food that does not go towards the next age or an army.
- **Feedback:** A new villager walks out of the Town Centre and waits for a job.

### Raise soldiers

Pay food for soldiers. Later ages give stronger ones.

- **Needs:** 2 Age
- **Costs:** 12 Food
- **Gives:** 1 Soldiers for each Age
- **Choice:** Infantry, archers or cavalry. Each has a counter, and the opponent can see what you built.
- **Feedback:** The soldiers line up outside the barracks and the army count goes up.

### Attack

March on the neighbour. The battle uses up soldiers and may take ground.

- **Costs:** 4 Soldiers
- **Gives:** 1 Ground taken (60% of the time)
- **Choice:** Raid the gold miners at the edge, or go for the Town Centre and risk the whole army.
- **Feedback:** The minimap flashes where the fight is, and the taken ground turns your colour.

## Rules

### Setting up

1. Each player starts with a Town Centre, 3 **Villagers**, a scout and a little **Food**, out of sight of the others.

### Playing

1. Everyone plays at the same time. In this sketch **Raise soldiers** opens in the Feudal Age, which is when most build orders start an army.

### Limits

1. The population limit holds the town to 30 **Villagers** here.

### Winning

1. The match is a conquest. In this sketch it is won at 6 **Ground taken**.

### Ending

1. A real match has no clock. This sketch stops at 40 **Minutes** so that a stalled game ends.

### Looking after the player

1. A player may resign at any moment. Every match can be saved as a recording so that both players can see afterwards where it turned.

## The player's journey

### Discovery

A friend shows a recording of a walled town falling to trebuchets.

- **Open question:** Raise a question that only playing can answer.

### Onboarding

In the first five minutes the player trains a villager and sees the food come in faster.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player learns a build order, then learns when to leave it.

- **Rising challenge:** The task gets harder at about the speed the player gets better.

### Endgame

Regular opponents study each other's saved matches.

- **Small league:** Players compare themselves with a few people near their own level.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 1 | `█░░░░░░░░░` |
| Development & Accomplishment | 8 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | 7 | 10 | `██████████` |
| Ownership & Possession | – | 1 | `█░░░░░░░░░` |
| Social Influence & Relatedness | – | 4 | `████░░░░░░` |
| Scarcity & Impatience | 6 | 8 | `████████░░` |
| Unpredictability & Curiosity | – | 6 | `██████░░░░` |
| Loss & Avoidance | – | 0 | `░░░░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 1 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Gather | 1 | 29.1 |
| Advance to the next age | 1 | 2.4 |
| Train a villager | 1 | 25.9 |
| Raise soldiers | 1 | 17.1 |
| Attack | 1 | 10.3 |

- `conquest` (win) comes true in 100% of plays, typically in session 1.
- `time` (end) never comes true.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One match | A friend posts a lobby in the group chat. | Gather | 100% |

- 12% of the actions carried out have a result that is not known in advance.
- A typical player never ends a session with more that lasts than they began with.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### A player who follows the build order: holds

- The rule "conquest" comes up in 100% of plays, wanted 90% to 100%
- "Villagers" at the end: 30, wanted 25 to 30
- 0% of plays run out of things to do, wanted none

### What if the town never grew past its first three villagers?: holds

- The rule "conquest" comes up in 0% of plays, wanted 0%
- The rule "time" comes up in 100% of plays, wanted 100%
- 0% of plays run out of things to do, wanted none

### A player who never trains a villager: holds

- The rule "conquest" comes up in 0% of plays, wanted 0% to 5%
- 0% of plays run out of things to do, wanted none

## Decided on purpose

- **A time scale has no loop** (`missing-scale`). Each match stands alone. What carries over is the build order in the player's head and the friend they want a rematch with.

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
