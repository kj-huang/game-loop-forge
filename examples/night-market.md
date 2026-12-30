# Night Market

You run a food stall in a Taiwanese night market. Over ten turns, build the stall that the whole street queues for.

**For:** Families and friends who like light strategy  
**Players:** 2 to 4  
**Session:** One game at the table, 45 minutes

## Loops

- **One turn** (moment to moment): Pick a recipe → Put it on the grill (if possible) → Serve the queue → Invite a food critic (if possible) → again
- **One evening** (one session): One turn ×10 → again

```mermaid
flowchart LR
  r_turn(["Turns"])
  r_recipe(["Recipes in hand"])
  r_coin(["Coins"])
  r_dish(["Dishes on the grill"])
  r_fame(["Fame"])
  a_pick-recipe["Pick a recipe"]
  r_turn --> a_pick-recipe
  a_pick-recipe --> r_recipe
  a_cook["Put it on the grill"]
  r_recipe --> a_cook
  r_coin --> a_cook
  a_cook --> r_dish
  a_serve["Serve the queue"]
  a_serve --> r_coin
  r_dish -. boosts .-> a_serve
  a_invite-critic["Invite a food critic"]
  r_coin --> a_invite-critic
  a_invite-critic --> r_fame
```

## Actions

### Pick a recipe

Take one recipe from the five on the street, then slide the rest along.

- **Costs:** 1 Turns
- **Gives:** 1 Recipes in hand
- **Choice:** Take the recipe you need, or take the one your neighbour is clearly waiting for.
- **Feedback:** The gap on the street closes and everyone sees what you took.

### Put it on the grill

Pay for the ingredients and place the recipe next to your other dishes.

- **Costs:** 1 Recipes in hand, 2 Coins
- **Gives:** 1 Dishes on the grill
- **Choice:** Dishes that share a flavour boost each other, but customers get bored of a stall with only one flavour.
- **Feedback:** Matching flavour symbols join up across the two cards.

### Serve the queue

Earn one coin for each dish on your grill.

- **Gives:** 1 Coins for each Dishes on the grill
- **Feedback:** Coins cross the table from the bank to your stall.

### Invite a food critic

Pay a critic to review your stall. Each critic visits only once.

- **Costs:** 6 Coins
- **Gives:** 3 Fame
- **Choice:** Invite the easy critic now, or save for the famous one and hope nobody gets there first.
- **Feedback:** The critic leaves the street and sits down at your stall for the rest of the game.

## Rules

### Setting up

1. Each player takes a stall with 1 dish already on it, 2 **Recipes in hand** and 3 **Coins**. Lay five recipes along the street.
2. Place the famous critic face up at the end of the street. She costs 12 coins and is worth 8 **Fame**.

### Playing

1. On your turn: **Pick a recipe**, then you may **Put it on the grill**, then **Serve the queue**, then you may **Invite a food critic**. Play passes to the left.
2. Two neighbouring dishes that share a flavour pay 1 extra coin when you **Serve the queue**.

### Limits

1. The grill holds 8 dishes. To cook a ninth, first remove one.

### Scoring

1. At the end, add 1 **Fame** for each different flavour on your grill.

### Winning

1. The evening ends when every player has used 10 **Turns**. The most **Fame** wins. If players are level, the one with fewer dishes wins.

### Looking after the player

1. The player with the least **Fame** takes the first turn in every round, so nobody is shut out early.

## The player's journey

### Discovery

The box shows the famous critic and the lit street, and people want to sit down.

- **Locked door in plain sight:** The player sees something good early and understands what it takes to get it.

### Onboarding

By the end of turn two, everyone has cooked something and been paid for it.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

Players start to watch each other's grills and pick recipes to deny them.

- **Many routes:** Every goal can be reached in at least two different ways.

### Endgame

After a few games, the group invents its own recipes.

- **Player-made content:** Veterans make levels, cards or challenges for other people.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 0 | `░░░░░░░░░░` |
| Development & Accomplishment | – | 7 | `███████░░░` |
| Empowerment of Creativity & Feedback | 8 | 10 | `██████████` |
| Ownership & Possession | – | 1 | `█░░░░░░░░░` |
| Social Influence & Relatedness | 5 | 6 | `██████░░░░` |
| Scarcity & Impatience | 6 | 7 | `███████░░░` |
| Unpredictability & Curiosity | – | 2 | `██░░░░░░░░` |
| Loss & Avoidance | – | 0 | `░░░░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 1 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Pick a recipe | 1 | 10 |
| Put it on the grill | 1 | 7 |
| Serve the queue | 1 | 10 |
| Invite a food critic | 1 | 6 |

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One evening | Someone takes the box off the shelf after dinner and deals out the stalls. | Pick a recipe | 100% |

- 0% of the actions carried out have a result that is not known in advance.
- A typical player never ends a session with more that lasts than they began with.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Decided on purpose

- **A time scale has no loop** (`missing-scale`). Each evening stands alone. The long game is the group getting better at reading each other.

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
