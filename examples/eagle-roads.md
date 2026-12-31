# Eagle Roads

You head a family in an old republic. On the map you tax, recruit and march, and each siege is fought out on the field. Every province you take pays for the next army.

**For:** People who like a long campaign they can leave and come back to  
**Players:** 1  
**Session:** One evening, six turns on the map

## Loops

- **One turn** (moment to moment): Collect taxes → Recruit a legion (if possible) → Lay siege (if possible) → again
- **One evening** (one session): One turn ×6 → again
- **The family's rise** (long term): Stand for office → again

```mermaid
flowchart LR
  r_turn(["Turns tonight"])
  r_silver(["Silver"])
  r_legion(["Legions"])
  r_province(["Provinces"])
  r_glory(["Glory"])
  r_office(["Offices held"])
  a_tax["Collect taxes"]
  r_turn --> a_tax
  a_tax --> r_silver
  r_province -. boosts .-> a_tax
  a_recruit["Recruit a legion"]
  r_silver --> a_recruit
  a_recruit --> r_legion
  a_siege["Lay siege"]
  r_silver --> a_siege
  r_legion -. needed .-> a_siege
  a_siege --> r_province
  a_siege --> r_glory
  a_siege -. may cost .-> r_legion
  a_stand-for-office["Stand for office"]
  r_glory --> a_stand-for-office
  a_stand-for-office --> r_office
```

## Actions

### Collect taxes

End the turn. Every province pays into the treasury.

- **Costs:** 1 Turns tonight
- **Gives:** 2 Silver for each Provinces
- **Choice:** Tax hard and risk unrest, or tax lightly and let the towns grow.
- **Feedback:** Coins run along the roads on the map into your capital.

### Recruit a legion

Pay silver for a new legion in one of your towns.

- **Costs:** 14 Silver
- **Gives:** 1 Legions
- **Choice:** Heavy infantry that holds, or cavalry that wins fast and dies fast.
- **Feedback:** A new banner stands next to the town.

### Lay siege

March on a neighbouring town and fight the battle yourself.

- **Needs:** 2 Legions
- **Costs:** 6 Silver
- **Gives:** 1 Provinces (55% of the time), 1 to 2 Glory
- **Risk:** 30% chance to lose 1 Legions
- **Choice:** Storm the walls today, or starve the town out and lose a season.
- **Feedback:** The camera drops from the map onto the field, and after the battle the town changes colour or your banner falls.

### Stand for office

Spend your glory in the capital to win an office for a member of the family. Each office is harder to win than the last.

- **Costs:** 6 Glory for each Offices held
- **Gives:** 1 Offices held
- **Choice:** Give the office to your best general, who then has to stay in the capital, or to an heir who needs the name.
- **Feedback:** The family tree shows the new title, and the other families comment on it.

## Rules

### Setting up

1. You start with 2 **Provinces**, 2 **Legions**, 10 **Silver** and the 1 **Offices held** your father held. The rest of the map is covered until an army or a spy has seen it.

### Playing

1. In a turn you may **Recruit a legion** and **Lay siege**, and the turn ends when you **Collect taxes**. A **Lay siege** needs 2 **Legions** in the same army.

### Limits

1. The treasury feeds 8 **Legions**. A ninth cannot be recruited.

### Winning

1. The campaign is won with 20 **Provinces** and 4 **Offices held**.

### Looking after the player

1. The game saves after every turn and after every battle. Nothing moves on the map while it is closed, and the turn counter tells you when six turns have passed tonight.

## The player's journey

### Discovery

The first screen is the map with most of it dark.

- **Open question:** Raise a question that only playing can answer.

### Onboarding

An adviser walks the player through one siege that is hard to lose.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player plans three towns ahead, because each one pays for the next.

- **Visible progress:** The player can always see how far they have come and what is next.

### Endgame

With the campaign won, the player tries a weaker family.

- **Mastery marks:** Optional, harder ways to do something the player can already do.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 1 | `█░░░░░░░░░` |
| Development & Accomplishment | 7 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | – | 9 | `█████████░` |
| Ownership & Possession | 7 | 7 | `███████░░░` |
| Social Influence & Relatedness | – | 0 | `░░░░░░░░░░` |
| Scarcity & Impatience | – | 2 | `██░░░░░░░░` |
| Unpredictability & Curiosity | 5 | 8 | `████████░░` |
| Loss & Avoidance | – | 3 | `███░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 12 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Collect taxes | 1 | 5.7 |
| Recruit a legion | 1 | 2.1 |
| Lay siege | 1 | 4.4 |
| Stand for office | 2 | 0.4 |

- `republic` (win) comes true in 100% of plays, typically in session 7.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One evening | The save opens on the map exactly as it was left, with the town you meant to take next. | Collect taxes | 100% |
| The family's rise | A messenger from the capital says an office falls vacant this year. | Stand for office | 40% |

- 35% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Silver, Legions, Provinces, Glory, Offices held than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who plays every evening: holds

- The rule "republic" comes up in 100% of plays, wanted 90% to 100%
- The rule "republic" first comes up in session 7, wanted 5 to 9
- "Lay siege" first comes up in session 1, wanted 1
- 0% of plays run out of things to do, wanted none

### What if new provinces paid nothing, and the treasury got 4 a turn whatever its size?: holds

- The rule "republic" comes up in 36.5% of plays, wanted 0% to 60%
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
