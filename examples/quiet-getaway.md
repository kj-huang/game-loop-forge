# Quiet Getaway

You drive for a crew in a harbour city that you can cross from end to end. Small jobs pay for a better car and a better crew, and those make the big job possible. In between, the city is yours to waste time in.

**For:** Adults who like a story they can wander away from  
**Players:** 1  
**Session:** An hour or two in the city

## Loops

- **One drive** (moment to moment): Roam → Take a small job (if possible) → Work on the garage (if possible) → again
- **One night** (one session): One drive ×3 → again
- **The plan** (long term): Pull the big job → again

```mermaid
flowchart LR
  r_hour(["Hours tonight"])
  r_cash(["Cash"])
  r_heat(["Heat"])
  r_garage(["Garage"])
  r_lead(["Leads"])
  r_score(["Big jobs done"])
  a_roam["Roam"]
  r_hour --> a_roam
  a_roam --> r_lead
  a_roam --> r_cash
  a_small-job["Take a small job"]
  r_hour --> a_small-job
  r_heat --> a_small-job
  a_small-job --> r_cash
  r_garage -. boosts .-> a_small-job
  a_small-job -. may cost .-> r_cash
  a_upgrade["Work on the garage"]
  r_cash --> a_upgrade
  a_upgrade --> r_garage
  a_big-job["Pull the big job"]
  r_lead --> a_big-job
  r_cash --> a_big-job
  r_garage -. needed .-> a_big-job
  a_big-job --> r_score
  a_big-job --> r_lead
```

## Actions

### Roam

Drive with no goal. Sometimes the city shows you something.

- **Costs:** 1 Hours tonight
- **Gives:** 1 Leads (50% of the time), 0 to 6 Cash
- **Choice:** Follow the stranger who waves you down, or the radio call about a van left open at the docks.
- **Feedback:** The radio changes station as you cross into a new district, and a marker appears if something is going on.

### Take a small job

Drive for someone. The pay grows with what is in your garage.

- **Costs:** 1 Hours tonight, 1 Heat
- **Gives:** 6 to 10 Cash for each Garage
- **Risk:** 20% chance to lose 15 Cash
- **Choice:** Take the fast route past the station, or the long way under the bridges.
- **Feedback:** The pay is counted out on the passenger seat, or the sirens start.

### Work on the garage

Buy or tune a car. Each one costs more than the last.

- **Costs:** 60 Cash for each Garage
- **Gives:** 1 Garage
- **Choice:** Something fast that everyone remembers, or something dull that nobody looks at twice.
- **Feedback:** The new car stands in the garage in the colour you chose, and the next job offers start to mention it.

### Pull the big job

Plan it, pay the crew up front and drive it. It takes leads to find, cash to set up and a garage to carry out.

- **Needs:** 3 Garage
- **Costs:** 4 Leads, 120 Cash
- **Gives:** 1 Big jobs done, 1 Leads
- **Choice:** Go in loud with the expensive crew, or quiet with the cheap one who might panic.
- **Feedback:** A long drive home with the radio off, and then one more square on the planning board is crossed out. Someone from the job always knows about another.

## Rules

### Setting up

1. You arrive with one tired car, 20 **Cash** and a phone number.

### Playing

1. The city is open from the start. You may **Roam**, take a **Take a small job** or **Work on the garage** in any order. A **Pull the big job** opens with 3 in the **Garage**, 4 **Leads** and 120 **Cash** for the crew.

### Limits

1. When **Heat** is used up the crew lies low and no job is offered until the next night.

### Winning

1. The story ends after 5 **Big jobs done**. The city stays open afterwards.

### Looking after the player

1. Nothing in the city waits for you or runs out while the game is closed. The game saves on its own whenever you get out of a car.

## The player's journey

### Discovery

The first minute is a drive along the harbour with no instructions.

- **Toy first:** Before any rules, hand over something that is pleasant to poke at.

### Onboarding

The first small job is paid within ten minutes.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player starts to plan which car the next big job needs.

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
| Take a small job | 1 | 3 |
| Work on the garage | 2 | 0.2 |
| Pull the big job | 7 | 0.4 |

- `last-job` (win) comes true in 100% of plays, typically in session 14.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One night | The last thing the player saw was a phone message in the game from a crew member about tomorrow. | Roam | 100% |
| The plan | The planning board in the hideout fills up, and the last empty square is the driver. | Pull the big job | 35% |

- 92% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Cash, Garage, Leads, Big jobs done than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who follows the story: holds

- The rule "last-job" comes up in 100% of plays, wanted 90% to 100%
- The rule "last-job" first comes up in session 14, wanted 10 to 18
- "Pull the big job" first comes up in session 7, wanted 5 to 12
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
