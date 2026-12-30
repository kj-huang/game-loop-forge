# Ready Together

You live on an island where the ground shakes. Get your home ready, get to know the people on your street, and practise together before the day it counts.

**For:** Every household in the country  
**Players:** 1 or more  
**Session:** Two evenings in the week, ten minutes each

## The place: Halvora, an invented island country of three million people

### What matters most

1. Societal Safety
2. Social Harmony
3. Citizen Wellness

### Starting conditions

Scores run from 1 to 10 and say how easily a government can carry out change here. High is not better. Do not add them up.

| Condition | Score | Which means | How we know | What the design does |
| --- | --- | --- | --- | --- |
| Authority Dynamics | 3 | People question orders and expect to be asked first. | In this invented country, the last two evacuation orders were followed by fewer than half of the people. | The invitation comes from the street's own fire volunteers and is never an order. |
| Time Orientation | 3 | Today counts for more than a promise about later. | Two earlier campaigns lost most people within a month. | Something is finished on the very first evening. |
| Stability vs. Turmoil | 5 |  | The last deadly earthquake was 19 years ago. |  |
| Homogeneity vs. Diversity | 2 | There are many languages, faiths or regional ways of life. | Four languages are spoken, and the northern villages have their own councils. | The card exists in all four languages, and each council may change up to three of the ten items. |
| Governance Transparency | 7 |  | Budgets are public, and the auditor's reports are read. |  |
| Utility Infrastructure | 3 | Power, transport or internet is missing in many places. | One home in five has no reliable internet. | Everything works on paper. The website only repeats it. |

### Who tried this before

The Great ShakeOut, an earthquake drill first held in Southern California on 13 November 2008. It was planned as a single event and became a yearly one.

- **Alike:** A known earthquake risk, and many languages side by side (Homogeneity vs. Diversity). In Los Angeles County, 55% of people speak a language other than English at home.
- **Different:** 93% of households in Los Angeles County have broadband (Utility Infrastructure), so Halvora has to work on paper as well. The ShakeOut is also one drill a year, and Halvora needs something to do in between.
- **Source:** https://shakeout.org/history and https://www.census.gov/quickfacts/fact/table/losangelescountycalifornia (2020 to 2024)

### Who it has to work for

| Who | What could keep them out | What the design does | Simulated |
| --- | --- | --- | --- |
| People who work nights | They have one free evening in a week. | Either evening will do, and the street picks the day of the drill. | Holds (`one-evening`) |
| Older people who live alone | Fixing shelves, and opening the door to strangers. | A volunteer they already know comes first, and brings the tools. | Not yet |
| Families with small children | In some weeks there is no time at all. | Nothing runs out and nothing is lost. They go on where they stopped. | Holds (`misses-often`) |
| People who have just moved here | They know nobody on the street. | The first visit is made to them. | Not yet |

## Loops

- **Ten minutes** (moment to moment): Knock on a door (if possible) → Get one thing ready (if possible) → again
- **One week** (one session): Ten minutes → again
- **The street gets ready** (long term): Hold a street drill → again

```mermaid
flowchart LR
  r_evening(["Free evenings"])
  r_ready(["Things ready at home"])
  r_trust(["Neighbours who would knock"])
  r_street(["Street readiness"])
  a_prepare["Get one thing ready"]
  r_evening --> a_prepare
  a_prepare --> r_ready
  a_visit["Knock on a door"]
  r_evening --> a_visit
  r_ready -. needed .-> a_visit
  a_visit --> r_trust
  r_street -. boosts .-> a_visit
  a_visit --> r_ready
  a_drill["Hold a street drill"]
  r_trust --> a_drill
  a_drill --> r_street
```

## Actions

### Get one thing ready

Store water, fix a shelf to the wall or agree on a meeting point.

- **Costs:** 1 Free evenings
- **Gives:** 1 Things ready at home
- **Choice:** Do the easy one tonight, or the one your family keeps putting off.
- **Feedback:** You tick it off on the card by the door, where everyone at home sees it.

### Knock on a door

Ask a neighbour what they would need if the lights went out, and get one thing ready together.

- **Needs:** 1 Things ready at home
- **Costs:** 1 Free evenings
- **Gives:** 1 Neighbours who would knock for each Street readiness (80% of the time), 1 Things ready at home
- **Choice:** Visit someone you already know, or the door nobody has knocked on.
- **Feedback:** They tell you one thing you did not know, or that now is a bad time.

### Hold a street drill

Everyone who agreed steps outside, finds the meeting point and counts who is missing.

- **Costs:** 3 Neighbours who would knock for each Street readiness
- **Gives:** 1 Street readiness
- **Choice:** Practise at noon when it is easy, or at night when it is real.
- **Feedback:** You hear how many minutes it took, and how many doors still have nobody to knock on them.

## Rules

### Setting up

1. A fire volunteer from the street brings every household a printed card, in its own language, with ten things to get ready. Each council may change up to three of them. It needs no phone and no account.

### Playing

1. Start with one thing at home. After that you may **Knock on a door** in any week. Go to people who have just moved in first. A volunteer they already know visits people who live alone.

### Limits

1. Nobody can be signed up for a **Hold a street drill** by someone else. The street picks the day.

### Ending

1. After four drills your street is ready. From then on it helps a new street begin.

### Looking after the player

1. Taking part is voluntary. No list of who did or did not join is kept, and help after an earthquake never depends on it.

## The player's journey

### Discovery

The card arrives in the week of the yearly test siren, and the first item takes five minutes.

### Onboarding

One thing is ready at home and one neighbour knows your name.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The street holds a drill and hears how many minutes it took.

### Endgame

People from a ready street show the next street how to start.

- **Mentor:** Experienced players help new ones, and both get something out of it.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | 7 | 4 | `████░░░░░░` |
| Development & Accomplishment | 5 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | – | 3 | `███░░░░░░░` |
| Ownership & Possession | – | 1 | `█░░░░░░░░░` |
| Social Influence & Relatedness | 6 | 9 | `█████████░` |
| Scarcity & Impatience | – | 4 | `████░░░░░░` |
| Unpredictability & Curiosity | – | 2 | `██░░░░░░░░` |
| Loss & Avoidance | – | 0 | `░░░░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 26 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Get one thing ready | 1 | 0.5 |
| Knock on a door | 1 | 1.5 |
| Hold a street drill | 3 | 0.4 |

- `street-ready` (end) comes true in 100% of plays, typically in session 11.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One week | A neighbour rings the bell, or the note they left last week is still on the fridge. | Knock on a door | 100% |
| The street gets ready | The street picks a day together, and a paper sign goes up on the corner the week before. | Hold a street drill | 37% |

- 65% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Things ready at home, Neighbours who would knock, Street readiness than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### A household that uses both evenings: holds

- "Get one thing ready" first comes up in session 1, wanted 1
- "Hold a street drill" first comes up in session 3, wanted 2 to 8
- The rule "street-ready" comes up in 100% of plays, wanted 80% to 100%
- The rule "street-ready" first comes up in session 11, wanted 9 to 26
- 0% of plays run out of things to do, wanted none

### Someone who works nights and has one evening: holds

- "Knock on a door" first comes up in session 2, wanted 1 to 4
- "Hold a street drill" comes up in 100% of plays, wanted 80% to 100%
- "Hold a street drill" first comes up in session 4, wanted 2 to 8
- "Things ready at home" after session 12: 10, wanted 8 to 10
- 0% of plays run out of things to do, wanted none

### A family that misses every third step: holds

- "Things ready at home" after session 13: 10, wanted 7 to 10
- "Hold a street drill" comes up in 100% of plays, wanted 90% to 100%
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words. The 18 variables, their scale and the eight goals come from the Nationcraft Framework by Yu-kai Chou. The explanations and questions here are this project's own words.</sub>
