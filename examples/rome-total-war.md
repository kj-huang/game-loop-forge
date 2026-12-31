# Rome: Total War

A reading of the loops in the campaign of Rome: Total War. You lead one of the Roman families. On the campaign map you tax, recruit and march, and each siege is fought out as a battle. Every settlement you take pays for the next army. The numbers are a sketch for the simulator and are not the game's own.

**For:** People who like a long campaign they can leave and come back to  
**Players:** 1  
**Session:** One evening, six turns on the map

## Loops

- **One turn** (moment to moment): Collect taxes → Recruit an army (if possible) → Lay siege (if possible) → again
- **One evening** (one session): One turn ×6 → again
- **The family's rise** (long term): Stand for office → again

```mermaid
flowchart LR
  r_turn(["Turns tonight"])
  r_silver(["Denarii"])
  r_legion(["Armies"])
  r_province(["Settlements"])
  r_glory(["Standing with the Senate"])
  r_office(["Senate offices held"])
  a_tax["Collect taxes"]
  r_turn --> a_tax
  a_tax --> r_silver
  r_province -. boosts .-> a_tax
  a_recruit["Recruit an army"]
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

End the turn. Every settlement pays into the treasury.

- **Costs:** 1 Turns tonight
- **Gives:** 2 Denarii for each Settlements
- **Choice:** Tax hard and risk unrest, or tax lightly and let the settlement grow.
- **Feedback:** The treasury figure at the foot of the map changes, in green or in red.

### Recruit an army

Pay denarii to train units in one of your settlements.

- **Costs:** 14 Denarii
- **Gives:** 1 Armies
- **Choice:** Heavy infantry that holds, or cavalry that wins fast and dies fast.
- **Feedback:** A new army stands next to the settlement on the map.

### Lay siege

March on a neighbouring settlement and fight the battle yourself. The Senate notices.

- **Needs:** 2 Armies
- **Costs:** 6 Denarii
- **Gives:** 1 Settlements (55% of the time), 1 to 2 Standing with the Senate
- **Risk:** 30% chance to lose 1 Armies
- **Choice:** Assault the walls this turn, or sit outside and starve the settlement out over several.
- **Feedback:** The camera drops from the map onto the field, and after the battle the settlement changes colour or your army is gone.

### Stand for office

Use your standing with the Senate to win an office for a member of the family. Each office is harder to win than the last.

- **Costs:** 6 Standing with the Senate for each Senate offices held
- **Gives:** 1 Senate offices held
- **Choice:** Keep doing what the Senate asks to stay in favour, or take the settlement it did not ask for.
- **Feedback:** The family tree shows the new title next to the family member's name.

## Rules

### Setting up

1. You start with 2 **Settlements**, 2 **Armies**, 10 **Denarii** and 1 **Senate offices held**. The rest of the map is covered until an army or a spy has seen it.

### Playing

1. In a turn you may **Recruit an army** and **Lay siege**, and the turn ends when you **Collect taxes**. A **Lay siege** needs 2 **Armies** in the same army.

### Limits

1. In this sketch the treasury keeps 8 **Armies** and no more.

### Winning

1. The real campaign asks for 50 settlements and Rome itself. This sketch is won with 20 **Settlements** and 4 **Senate offices held**.

### Looking after the player

1. The campaign is turn-based and can be saved at any point on the map. Nothing moves while it is closed.

## The player's journey

### Discovery

The first screen is the map with most of it dark.

- **Open question:** Raise a question that only playing can answer.

### Onboarding

An adviser walks the player through a first battle that is hard to lose.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player plans three settlements ahead, because each one pays for the next.

- **Visible progress:** The player can always see how far they have come and what is next.

### Endgame

With the campaign won, the player tries one of the factions it unlocked.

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
| Recruit an army | 1 | 2.1 |
| Lay siege | 1 | 4.4 |
| Stand for office | 2 | 0.4 |

- `republic` (win) comes true in 100% of plays, typically in session 7.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One evening | The save opens on the map exactly as it was left, with the settlement you meant to take next. | Collect taxes | 100% |
| The family's rise | A message from the Senate with a new mission. | Stand for office | 40% |

- 35% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Denarii, Armies, Settlements, Standing with the Senate, Senate offices held than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who plays every evening: holds

- The rule "republic" comes up in 100% of plays, wanted 90% to 100%
- The rule "republic" first comes up in session 7, wanted 5 to 9
- "Lay siege" first comes up in session 1, wanted 1
- 0% of plays run out of things to do, wanted none

### What if new settlements paid nothing, and the treasury got 4 a turn whatever its size?: holds

- The rule "republic" comes up in 36.5% of plays, wanted 0% to 60%
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
