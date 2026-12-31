# Summer Pennant

You own a small-town ball club with a thin lineup and three farm teams. Each inning is a guessing game between pitcher and batter. Each win fills the stands, and the gate money brings up the next kid from the farm.

**For:** Baseball fans who like the at-bat and the front office  
**Players:** 1 to 2  
**Session:** One nine-inning game, about 30 minutes

## Loops

- **One inning** (moment to moment): Bat through an inning → again
- **One game** (one session): One inning ×9 → Close out the win (if possible) → again
- **Build the club** (long term): Read the farm report → Call up a prospect (if possible) → again

```mermaid
flowchart LR
  r_inning(["Innings"])
  r_run(["Runs"])
  r_gate(["Gate money"])
  r_prospect(["Prospects ready"])
  r_lineup(["Regulars who can hit"])
  r_win(["Wins"])
  a_bat["Bat through an inning"]
  r_inning --> a_bat
  a_bat --> r_run
  r_lineup -. boosts .-> a_bat
  a_close-out["Close out the win"]
  r_run --> a_close-out
  a_close-out --> r_win
  a_close-out --> r_gate
  a_close-out -. may cost .-> r_gate
  a_farm-report["Read the farm report"]
  a_farm-report --> r_prospect
  a_call-up["Call up a prospect"]
  r_prospect --> a_call-up
  r_gate --> a_call-up
  a_call-up --> r_lineup
```

## Actions

### Bat through an inning

Guess the pitch and swing. More real hitters in the lineup means more chances to score.

- **Costs:** 1 Innings
- **Gives:** 0 to 1 Runs for each Regulars who can hit (35% of the time)
- **Choice:** Sit on the fastball and look foolish on the curve, or protect the plate and give up the long ball.
- **Feedback:** The crack of the bat is different for every kind of contact, and the crowd tells you before the camera does.

### Close out the win

With enough runs on the board, your pitchers hold on. A win sells tickets.

- **Costs:** 4 Runs
- **Gives:** 1 Wins, 2 to 4 Gate money
- **Risk:** 20% chance to lose 1 Gate money
- **Choice:** Leave the tired starter in, or bring on the closer you might need tomorrow.
- **Feedback:** The last out, the handshake line, and the attendance figure for the night.

### Read the farm report

See who is ready in the minors. Some weeks nobody is.

- **Gives:** 1 Prospects ready (30% of the time)
- **Choice:** Three farm teams, and time to watch only one of them play.
- **Feedback:** A scout's one-line note on each player, with an arrow up or down.

### Call up a prospect

Pay for the move and put the kid in the lineup. Good regulars cost more to improve on.

- **Costs:** 1 Prospects ready, 2 Gate money for each Regulars who can hit
- **Gives:** 1 Regulars who can hit
- **Choice:** Bring him up now while he is hot, or leave him a month and risk another club's offer.
- **Feedback:** He walks into the clubhouse, gets a number, and the crowd reads his name on the board for the first time.

## Rules

### Setting up

1. You take over a club with 2 real hitters in the **Regulars who can hit**, 1 **Prospects ready** and 2 **Gate money** in the till.

### Playing

1. You **Bat through an inning** for nine innings. With 4 **Runs** or more you **Close out the win**. Between games you read the **Read the farm report** and may **Call up a prospect**.

### Limits

1. The lineup has 9 places and the farm holds 5 **Prospects ready**.

### Winning

1. The club wins the pennant with its 15th **Wins** of the summer.

### Looking after the player

1. The season moves only when you play. A game can be stopped after any inning and picked up there, and nothing in the club is ever sold for real money.

## The player's journey

### Discovery

The first thing the player does is hit a ball in an empty park.

- **Toy first:** Before any rules, hand over something that is pleasant to poke at.

### Onboarding

The opening game is against the weakest club and ends with a crowd figure.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player watches the farm report as closely as the scoreboard.

- **Home base:** A place that grows as the player plays, and shows what they have done.

### Endgame

After a pennant, the player takes on the club with the smallest park.

- **Mastery marks:** Optional, harder ways to do something the player can already do.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 0 | `░░░░░░░░░░` |
| Development & Accomplishment | 6 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | – | 8 | `████████░░` |
| Ownership & Possession | 7 | 9 | `█████████░` |
| Social Influence & Relatedness | – | 0 | `░░░░░░░░░░` |
| Scarcity & Impatience | – | 5 | `█████░░░░░` |
| Unpredictability & Curiosity | 7 | 10 | `██████████` |
| Loss & Avoidance | – | 6 | `██████░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 30 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Bat through an inning | 1 | 9 |
| Close out the win | 1 | 0.7 |
| Read the farm report | 1 | 1 |
| Call up a prospect | 2 | 0.2 |

- `pennant` (win) comes true in 100% of plays, typically in session 21.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One game | The schedule on the office wall shows tonight's opponent and who is pitching for them. | Bat through an inning | 100% |
| Build the club | The morning paper on the owner's desk, with the standings and one line about a kid on the farm. | Read the farm report | 95% |

- 98% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Gate money, Prospects ready, Regulars who can hit, Wins than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who plays every game and reads every farm report: holds

- The rule "pennant" comes up in 99.5% of plays, wanted 90% to 100%
- The rule "pennant" first comes up in session 21, wanted 16 to 26
- "Call up a prospect" first comes up in session 2, wanted 1 to 4
- 0% of plays run out of things to do, wanted none

### What if nobody could ever be called up?: holds

- The rule "pennant" comes up in 51% of plays, wanted 20% to 80%
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
