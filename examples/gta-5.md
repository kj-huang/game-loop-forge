# Grand Theft Auto V

A reading of the loops in the story mode of Grand Theft Auto V. Los Santos is open from the start. Missions pay for better guns and cars, setup errands prepare each heist, and the heists carry the story. In between, the city is yours to waste time in. The numbers are a sketch for the simulator and are not the game's own.

**For:** Adults who like a story they can wander away from  
**Players:** 1  
**Session:** An hour or two in the city

## Loops

- **One drive** (moment to moment): Roam → Run a mission (if possible) → Buy guns and cars (if possible) → again
- **One night** (one session): One drive ×3 → again
- **The heists** (long term): Pull a heist → again

```mermaid
flowchart LR
  r_hour(["Hours tonight"])
  r_cash(["Cash"])
  r_heat(["Room under the wanted level"])
  r_garage(["Guns and cars"])
  r_lead(["Heist setups done"])
  r_score(["Heists done"])
  a_roam["Roam"]
  r_hour --> a_roam
  a_roam --> r_lead
  a_roam --> r_cash
  a_small-job["Run a mission"]
  r_hour --> a_small-job
  r_heat --> a_small-job
  a_small-job --> r_cash
  r_garage -. boosts .-> a_small-job
  a_small-job -. may cost .-> r_cash
  a_upgrade["Buy guns and cars"]
  r_cash --> a_upgrade
  a_upgrade --> r_garage
  a_big-job["Pull a heist"]
  r_lead --> a_big-job
  r_cash --> a_big-job
  r_garage -. needed .-> a_big-job
  a_big-job --> r_score
  a_big-job --> r_lead
```

## Actions

### Roam

Drive with no goal. Sometimes the city shows you something, and sometimes you pick up an errand for the next heist.

- **Costs:** 1 Hours tonight
- **Gives:** 1 Heist setups done (50% of the time), 0 to 6 Cash
- **Choice:** Stop for the stranger marked on the map, or chase the armoured van that just went past.
- **Feedback:** The radio changes station as you cross into a new district, and a marker appears if something is going on.

### Run a mission

Take a mission from a contact. In this sketch, better guns and cars make missions pay more.

- **Costs:** 1 Hours tonight, 1 Room under the wanted level
- **Gives:** 6 to 10 Cash for each Guns and cars
- **Risk:** 20% chance to lose 15 Cash
- **Choice:** Drive straight through and pick up stars, or take the long way and keep the police off you.
- **Feedback:** A mission-passed screen with the pay, or the stars in the corner start to flash.

### Buy guns and cars

Buy a weapon or tune a car. Each step costs more than the last.

- **Costs:** 60 Cash for each Guns and cars
- **Gives:** 1 Guns and cars
- **Choice:** Something fast that everyone remembers, or something dull that nobody looks at twice.
- **Feedback:** The car stands in your garage in the colour you chose, and it is there the next time you switch to that character.

### Pull a heist

Choose the approach and the crew on the planning board, then play it. It takes setups to prepare and money and gear to carry out.

- **Needs:** 3 Guns and cars
- **Costs:** 4 Heist setups done, 120 Cash
- **Gives:** 1 Heists done, 1 Heist setups done
- **Choice:** Go in loud or go in smart, with an expensive crew or a cheap one who might let you down.
- **Feedback:** The getaway, then the take split on screen between the crew. The story moves on to the next heist.

## Rules

### Setting up

1. You start with one car, 20 **Cash** and a phone.

### Playing

1. The city is open from the start. You may **Roam**, take a **Run a mission** or **Buy guns and cars** in any order. In this sketch a **Pull a heist** opens with 3 in **Guns and cars**, 4 **Heist setups done** and 120 **Cash**.

### Limits

1. When **Room under the wanted level** is used up, this sketch ends the missions for the sitting.

### Winning

1. The story is counted here as 5 **Heists done**. The city stays open afterwards.

### Looking after the player

1. Nothing in story mode waits for you or runs out while the game is closed, and the game saves on its own after missions. Online play and what it sells are left out of this reading.

## The player's journey

### Discovery

After the opening mission, the city is simply there to drive around in.

- **Toy first:** Before any rules, hand over something that is pleasant to poke at.

### Onboarding

The first missions are short and each one pays.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player starts to plan what the next heist needs.

- **Locked door in plain sight:** The player sees something good early and understands what it takes to get it.

### Endgame

After the story, players hunt for the things nobody told them about.

- **Secret:** A few things are never announced. Players find them and tell each other.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 0 | `░░░░░░░░░░` |
| Development & Accomplishment | – | 10 | `██████████` |
| Empowerment of Creativity & Feedback | 7 | 10 | `██████████` |
| Ownership & Possession | 5 | 6 | `██████░░░░` |
| Social Influence & Relatedness | – | 1 | `█░░░░░░░░░` |
| Scarcity & Impatience | – | 6 | `██████░░░░` |
| Unpredictability & Curiosity | 6 | 10 | `██████████` |
| Loss & Avoidance | – | 3 | `███░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 25 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Roam | 1 | 3 |
| Run a mission | 1 | 3 |
| Buy guns and cars | 2 | 0.2 |
| Pull a heist | 7 | 0.4 |

- `last-job` (win) comes true in 100% of plays, typically in session 14.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One night | The last thing the player saw was a message on the in-game phone from one of the three characters. | Roam | 100% |
| The heists | The planning board fills up as the setups are done. | Pull a heist | 35% |

- 92% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Cash, Guns and cars, Heist setups done, Heists done than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who follows the story: holds

- The rule "last-job" comes up in 100% of plays, wanted 90% to 100%
- The rule "last-job" first comes up in session 14, wanted 10 to 18
- "Pull a heist" first comes up in session 7, wanted 5 to 12
- 0% of plays run out of things to do, wanted none

### What if the first car were the only car?: holds

- The rule "last-job" comes up in 0% of plays, wanted 0%
- 0% of plays run out of things to do, wanted none

### Someone who only ever roams: holds

- The rule "last-job" comes up in 0% of plays, wanted 0%
- "Roam" comes up 3 times per session, wanted 3
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
