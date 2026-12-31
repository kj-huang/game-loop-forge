# Counter-Strike: Global Offensive

A reading of the loops in a competitive match of Counter-Strike: Global Offensive. Five against five, one life a round. Winning a round pays more than losing it, and money buys the gear that wins rounds. The losing side is paid just enough to come back. The real match is first to 16 of 30 rounds, halved here. The numbers are a sketch for the simulator and are not the game's own.

**For:** Adults who play competitive team games with friends  
**Players:** 10  
**Session:** One match, up to fifteen rounds

## Loops

- **One round** (moment to moment): Buy (if possible) → Start the round → Win it with rifles (if possible) → Steal it on pistols (if possible) → again
- **One match** (one session): One round ×15 → again
- **The ladder** (long term): Take the result → Rank up (if possible) → again

```mermaid
flowchart LR
  r_round(["Rounds left"])
  r_money(["Money"])
  r_rifle(["Rifles bought"])
  r_live(["Round in play"])
  r_won(["Rounds won"])
  r_elo(["Rating points"])
  r_rank(["Rank"])
  a_buy["Buy"]
  r_money --> a_buy
  a_buy --> r_rifle
  a_go-live["Start the round"]
  r_round --> a_go-live
  a_go-live --> r_live
  a_go-live --> r_money
  a_gun-round["Win it with rifles"]
  r_live --> a_gun-round
  r_rifle --> a_gun-round
  a_gun-round --> r_won
  a_gun-round --> r_money
  a_save-round["Steal it on pistols"]
  r_live --> a_save-round
  a_save-round --> r_won
  a_result["Take the result"]
  a_result --> r_elo
  r_won -. boosts .-> a_result
  a_rank-up["Rank up"]
  r_elo --> a_rank-up
  a_rank-up --> r_rank
```

## Actions

### Buy

Spend money on rifles, armour and grenades during the buy time.

- **Costs:** 5 Money
- **Gives:** 1 Rifles bought
- **Choice:** Force a buy now and be broke if you lose, or save together and buy properly next round.
- **Feedback:** Everyone can see what their teammates can afford, and somebody calls the plan.

### Start the round

The buy time ends and the round is live. Every team is paid at least the loser's bonus for it.

- **Costs:** 1 Rounds left
- **Gives:** 1 Round in play, 3 Money
- **Choice:** Go together on one bomb site, or split and trust two players to hold alone.
- **Feedback:** The freeze time ends, then footsteps, and a call from whoever sees something first.

### Win it with rifles

With full gear the round is yours more often than not, and a win pays extra.

- **Costs:** 1 Round in play, 1 Rifles bought
- **Gives:** 1 Rounds won (55% of the time), 2 to 4 Money (55% of the time)
- **Feedback:** The kill feed, the count of players left on each side, and silence from the players who are out.

### Steal it on pistols

Without rifles you lose most rounds. Now and then you take one anyway.

- **Costs:** 1 Round in play
- **Gives:** 1 Rounds won (20% of the time)
- **Choice:** Hide and keep what little you have, or rush for an upset that would break the other team's money.
- **Feedback:** The loss bonus arrives at the end of the round, larger after several losses in a row.

### Take the result

The match ends and every round you won counts towards your rating.

- **Gives:** 1 to 3 Rating points for each Rounds won
- **Choice:** Queue again while the team is warm, or stop for the night on this result.
- **Feedback:** The scoreboard, and now and then a new rank badge.

### Rank up

Enough rating points move you up one rank. Each rank asks for more, against better teams.

- **Costs:** 6 Rating points for each Rank
- **Gives:** 1 Rank
- **Feedback:** The new badge is shown to your team before the next match.

## Rules

### Setting up

1. Two teams of five. Each half starts with a pistol round, when nobody can afford a rifle.

### Playing

1. Before each round the team may **Buy**. Then you **Start the round**. The round is decided by **Win it with rifles** if rifles were bought and by **Steal it on pistols** if not. Players who are out watch until the next round.

### Limits

1. **Money** has a ceiling, and gear is lost when its owner dies.

### Winning

1. In this sketch the first team to win 8 rounds takes the match.

### Ending

1. The game has 18 ranks, counted here as 10. At the top the ladder has no more steps and matches go on.

### Looking after the player

1. A team may vote to surrender. Rank moves only on results and cannot be bought. Weapon cases and skins are left out of this reading.

## The player's journey

### Discovery

A friend needs a fifth player tonight.

- **Better with a friend:** One thing in the game is more fun with a second person, and possible without one.

### Onboarding

Casual matches before the first ranked ones.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player learns to read the other team's money as well as their own.

- **Rising challenge:** The task gets harder at about the speed the player gets better.

### Endgame

A regular five watches its own demos and coaches newer friends.

- **Mentor:** Experienced players help new ones, and both get something out of it.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 1 | `█░░░░░░░░░` |
| Development & Accomplishment | 8 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | – | 9 | `█████████░` |
| Ownership & Possession | – | 2 | `██░░░░░░░░` |
| Social Influence & Relatedness | 7 | 10 | `██████████` |
| Scarcity & Impatience | 6 | 9 | `█████████░` |
| Unpredictability & Curiosity | – | 7 | `███████░░░` |
| Loss & Avoidance | – | 3 | `███░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 30 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Buy | 1 | 11.5 |
| Start the round | 1 | 14.1 |
| Win it with rifles | 1 | 11.5 |
| Steal it on pistols | 1 | 2.5 |
| Take the result | 1 | 1 |
| Rank up | 1 | 0.4 |

- `match` (win) ends 46% of sessions.
- `top` (end) comes true in 100% of plays, typically in session 20.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One match | A friend who is already in the lobby sends an invite. | Start the round | 100% |
| The ladder | The scoreboard at the end of a match, and the chance that the rank badge changes. | Take the result | 100% |

- 37% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Rating points, Rank than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### A team playing opponents of its own level: holds

- The rule "match" comes up 0.5 times per session, wanted 0.3 to 0.6
- The rule "top" comes up in 100% of plays, wanted 90% to 100%
- The rule "top" first comes up in session 20, wanted 15 to 25
- 0% of plays run out of things to do, wanted none

### What if a lost round paid nothing?: holds

- The rule "match" comes up 0 times per session, wanted 0 to 0.05
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
