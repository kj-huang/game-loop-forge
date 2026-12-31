# Full Plates

Two to four friends run a kitchen that keeps moving under them. Orders come in faster than one person can cook them, so the only way through is to split the work and shout.

**For:** Friends and families on one sofa  
**Players:** 2 to 4  
**Session:** A handful of four-minute levels

## Loops

- **One order** (moment to moment): Chop → Cook and plate → Serve (if possible) → again
- **One level** (one session): One order ×8 → Count the tips (if possible) → again
- **The map** (long term): Open the next kitchen → again

```mermaid
flowchart LR
  r_second(["Time on the clock"])
  r_prepped(["Chopped ingredients"])
  r_plate(["Plates ready"])
  r_tip(["Tips"])
  r_star(["Stars"])
  r_kitchen(["Kitchens opened"])
  a_chop["Chop"]
  r_second --> a_chop
  a_chop --> r_prepped
  a_cook["Cook and plate"]
  r_second --> a_cook
  r_prepped --> a_cook
  a_cook --> r_plate
  a_cook -. may cost .-> r_plate
  a_serve["Serve"]
  r_plate --> a_serve
  a_serve --> r_tip
  a_count-up["Count the tips"]
  r_tip --> a_count-up
  a_count-up --> r_star
  a_open-kitchen["Open the next kitchen"]
  r_star --> a_open-kitchen
  a_open-kitchen --> r_kitchen
```

## Actions

### Chop

One player chops while another fetches.

- **Costs:** 1 Time on the clock
- **Gives:** 2 Chopped ingredients
- **Choice:** Chop for the order at the front, or for the three that share an ingredient.
- **Feedback:** The knife sound speeds up and the pile on the board grows.

### Cook and plate

Put the ingredients on the heat and get them onto a plate before they burn.

- **Costs:** 1 Time on the clock, 2 Chopped ingredients
- **Gives:** 1 Plates ready
- **Risk:** 15% chance to lose 1 Plates ready
- **Choice:** Watch the pan, or leave it and wash plates while it cooks.
- **Feedback:** The pan hisses, a bar fills, and then it beeps louder and louder.

### Serve

Carry a plate to the pass. Orders in the right sequence tip more.

- **Costs:** 1 Plates ready
- **Gives:** 2 to 5 Tips
- **Choice:** Serve what is ready, or hold it for the order that came first and keep the bonus running.
- **Feedback:** A bell rings, the ticket flies off the rail and the tip jar rattles.

### Count the tips

At the end of a level the tips turn into one, two or three stars.

- **Costs:** 12 Tips
- **Gives:** 1 to 3 Stars
- **Choice:** Move on with one star, or play the level again for three.
- **Feedback:** The stars stamp onto the screen one at a time while everyone watches.

### Open the next kitchen

Spend stars on the map to reach a kitchen with a new trick.

- **Costs:** 1 Stars for each Kitchens opened
- **Gives:** 1 Kitchens opened
- **Choice:** Two roads leave each kitchen: one to a harder level, one to a stranger one.
- **Feedback:** The van drives along the road on the map and the new kitchen unfolds.

## Rules

### Setting up

1. Everyone starts in the same small kitchen with one board, one pan and no orders yet.

### Playing

1. All players act at once. Somebody has to **Chop** before anybody can **Cook and plate**, and a plate has to exist before anybody can **Serve**.

### Limits

1. The counter holds 4 **Chopped ingredients** and the pass holds 3 **Plates ready**. Anything more falls on the floor.
2. When the **Time on the clock** run out the bell rings and nothing more can be cooked. Then you **Count the tips**.

### Winning

1. The story is finished when 6 **Kitchens opened** are open.

### Looking after the player

1. The score belongs to the team and is never split by player. A level can be left or restarted at any time and nothing earned is lost.

## The player's journey

### Discovery

Someone watches two friends fail a level, laughing, and asks for a controller.

- **Better with a friend:** One thing in the game is more fun with a second person, and possible without one.

### Onboarding

The first level cannot be failed and has only one recipe.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The group gives out jobs before the level starts without being told to.

- **Team goal:** A small group can win only if its members do different jobs.

### Endgame

The group goes back for three stars on every level.

- **Mastery marks:** Optional, harder ways to do something the player can already do.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 0 | `░░░░░░░░░░` |
| Development & Accomplishment | 6 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | – | 10 | `██████████` |
| Ownership & Possession | – | 0 | `░░░░░░░░░░` |
| Social Influence & Relatedness | 9 | 9 | `█████████░` |
| Scarcity & Impatience | 6 | 10 | `██████████` |
| Unpredictability & Curiosity | – | 8 | `████████░░` |
| Loss & Avoidance | – | 2 | `██░░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 12 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Chop | 1 | 8 |
| Cook and plate | 1 | 8 |
| Serve | 1 | 6.8 |
| Count the tips | 1 | 1 |
| Open the next kitchen | 1 | 0.6 |

- `all-open` (win) comes true in 100% of plays, typically in session 8.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One level | People are already on the sofa and somebody hands round the controllers. | Chop | 100% |
| The map | After the stars are counted, the map shows how many the next road needs. | Open the next kitchen | 63% |

- 32% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Stars, Kitchens opened than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### A group that keeps talking: holds

- The rule "all-open" comes up in 100% of plays, wanted 90% to 100%
- The rule "all-open" first comes up in session 8, wanted 6 to 10
- "Serve" comes up 6.8 times per session, wanted 4 to 8
- 0% of plays run out of things to do, wanted none

### What if a level were half as long?: holds

- The rule "all-open" comes up in 37% of plays, wanted 0% to 60%
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
