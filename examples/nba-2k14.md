# NBA 2K14

A reading of the loops in MyCAREER, the career mode of NBA 2K14. You make a rookie, play only your own minutes, get a teammate grade for every possession, and turn what you earn into a better player. The season decides whether the coach starts you. The numbers are a sketch for the simulator and are not the game's own.

**For:** Basketball fans who want one player's story, not a whole team's  
**Players:** 1  
**Session:** One game of the season, 20 to 30 minutes

## Loops

- **One night** (one session): Trip down the floor ×14 → Hear the final buzzer (if possible) → Spend skill points (if possible) → again
- **Trip down the floor** (moment to moment): Play a possession → again
- **The season** (long term): Earn a bigger role → again

```mermaid
flowchart LR
  r_touches(["Touches left tonight"])
  r_grade(["Teammate grade"])
  r_point(["Skill points"])
  r_trust(["Coach's trust"])
  r_rating(["Overall rating"])
  r_role(["Role on the team"])
  a_play-possession["Play a possession"]
  r_touches --> a_play-possession
  a_play-possession --> r_grade
  r_rating -. boosts .-> a_play-possession
  a_play-possession -. may cost .-> r_grade
  a_final-buzzer["Hear the final buzzer"]
  r_grade --> a_final-buzzer
  a_final-buzzer --> r_point
  r_role -. boosts .-> a_final-buzzer
  a_final-buzzer --> r_trust
  a_train["Spend skill points"]
  r_point --> a_train
  a_train --> r_rating
  a_earn-role["Earn a bigger role"]
  r_trust --> a_earn-role
  a_earn-role --> r_role
```

## Actions

### Play a possession

Run the play, take or pass the shot, and get back on defence. The better you are, the more often it comes off.

- **Costs:** 1 Touches left tonight
- **Gives:** 0 to 2 Teammate grade for each Overall rating
- **Risk:** 20% chance to lose 2 Teammate grade
- **Choice:** Take the open shot yourself, or make the extra pass that the grade likes and the box score does not.
- **Feedback:** The grade in the corner moves up or down at once, with two words saying why.

### Hear the final buzzer

A passing grade turns into skill points and a little of the coach's trust. A bigger role pays more.

- **Costs:** 6 Teammate grade
- **Gives:** 1 to 2 Skill points for each Role on the team, 1 Coach's trust
- **Feedback:** The final grade is shown with your stat line and what the game earned you.

### Spend skill points

Raise one part of your game. Every step costs more than the one before.

- **Costs:** 1 Skill points for each Overall rating
- **Gives:** 1 Overall rating
- **Choice:** Shooting shows up in the score tonight. Defence and passing show up in the coach's trust.
- **Feedback:** The attribute goes up and your overall rating may move with it.

### Earn a bigger role

When the coach trusts you enough, he changes the rotation. Each step up takes longer to earn.

- **Costs:** 3 Coach's trust for each Role on the team
- **Gives:** 1 Role on the team
- **Choice:** Ask for the starting place now, or stay with the second unit where the plays already run through you.
- **Feedback:** Your minutes go up, and at the next game your name is read out with the starters.

## Rules

### Setting up

1. You make your player, choose a position, play the Rookie Showcase and are drafted. You start on the bench with a **Overall rating** of 1.

### Playing

1. You control only your own player. After the game you may **Spend skill points**, and the coach decides whether you **Earn a bigger role**.

### Limits

1. The ball comes to you 14 times a night at most, whatever your **Role on the team**.

### Winning

1. A career has no fixed end. This sketch stops when you reach **Role on the team** 4 with a **Overall rating** of 10.

### Looking after the player

1. Any game can be simulated and no game has to be played on a set day. This reading counts only what is earned by playing and leaves out currency that can be bought.

## The player's journey

### Discovery

The player builds someone who looks and moves the way they want.

- **Make it yours:** The player names, colours or arranges something they will see every session.

### Onboarding

The Rookie Showcase before the draft, where the grade reacts to every decision.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player sees the grade, the points and the minutes pull each other up.

- **Visible progress:** The player can always see how far they have come and what is next.

### Endgame

A starter chases the records of the players who came before.

- **Mastery marks:** Optional, harder ways to do something the player can already do.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 0 | `░░░░░░░░░░` |
| Development & Accomplishment | 9 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | – | 10 | `██████████` |
| Ownership & Possession | 7 | 7 | `███████░░░` |
| Social Influence & Relatedness | 4 | 0 | `░░░░░░░░░░` |
| Scarcity & Impatience | – | 8 | `████████░░` |
| Unpredictability & Curiosity | – | 8 | `████████░░` |
| Loss & Avoidance | – | 2 | `██░░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 30 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Play a possession | 1 | 14 |
| Hear the final buzzer | 1 | 1 |
| Spend skill points | 1 | 0.5 |
| Earn a bigger role | 3 | 0.2 |

- `franchise` (win) comes true in 100% of plays, typically in session 18.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One night | The calendar shows tomorrow's opponent and the player you will be guarding. | Play a possession | 100% |
| The season | The team screen shows where you stand in the rotation. | Earn a bigger role | 16% |

- 96% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Skill points, Coach's trust, Overall rating, Role on the team than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who plays every game: holds

- The rule "franchise" comes up in 100% of plays, wanted 90% to 100%
- The rule "franchise" first comes up in session 18, wanted 14 to 22
- "Earn a bigger role" first comes up in session 3, wanted 2 to 6
- 0% of plays run out of things to do, wanted none

### What if skill points changed nothing about your player?: holds

- The rule "franchise" comes up in 0% of plays, wanted 0%
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
