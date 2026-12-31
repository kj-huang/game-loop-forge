# 真・三國無雙 (Dynasty Warriors)

A reading of the loops that the 真・三國無雙 (Dynasty Warriors) series shares, not of one entry in it. One officer against an army. You cut through crowds to fill the Musou gauge, spend it to turn the fight, and then face the enemy officers one by one. What they drop makes the next battle bigger. The numbers are a sketch for the simulator and are not the game's own.

**For:** People who want to feel powerful for half an hour  
**Players:** 1 to 2  
**Session:** One battle, 20 to 30 minutes

## Loops

- **One push** (moment to moment): Sweep through a crowd → Unleash the Musou attack (if possible) → Take on an officer (if possible) → again
- **One battle** (one session): One push ×6 → Defeat the commander (if possible) → again
- **The armoury** (long term): Improve the weapon → again

```mermaid
flowchart LR
  r_minute(["Time on the field"])
  r_ko(["K.O. count"])
  r_morale(["Your army's morale"])
  r_officer(["Officers beaten"])
  r_part(["Weapon parts"])
  r_weapon(["Weapon level"])
  r_field(["Battles won"])
  a_sweep["Sweep through a crowd"]
  r_minute --> a_sweep
  a_sweep --> r_ko
  r_weapon -. boosts .-> a_sweep
  a_rally["Unleash the Musou attack"]
  r_ko --> a_rally
  a_rally --> r_morale
  a_duel["Take on an officer"]
  r_minute --> a_duel
  r_morale -. needed .-> a_duel
  a_duel --> r_officer
  a_duel --> r_part
  a_duel -. may cost .-> r_morale
  a_take-field["Defeat the commander"]
  r_officer --> a_take-field
  a_take-field --> r_field
  a_take-field --> r_part
  a_forge["Improve the weapon"]
  r_part --> a_forge
  a_forge --> r_weapon
```

## Actions

### Sweep through a crowd

Wade into a formation. A better weapon clears more of it with each swing.

- **Costs:** 1 Time on the field
- **Gives:** 20 to 40 K.O. count for each Weapon level
- **Choice:** Clear the gate your allies are stuck at, or run for the supply camp behind the lines.
- **Feedback:** Soldiers fly, the K.O. counter spins and the Musou gauge fills.

### Unleash the Musou attack

Empty the gauge in one move that clears the space around you. In this sketch that is also what lifts your army's morale.

- **Costs:** 100 K.O. count
- **Gives:** 1 Your army's morale
- **Choice:** Use it now on the crowd, or hold it for the officer who is about to arrive.
- **Feedback:** The camera pulls in, the music changes, and allied soldiers across the map start to push forward.

### Take on an officer

Fight a named enemy. An army with high morale keeps the crowd off your back.

- **Needs:** 2 Your army's morale
- **Costs:** 1 Time on the field
- **Gives:** 1 Officers beaten (70% of the time), 1 to 2 Weapon parts (50% of the time)
- **Risk:** 25% chance to lose 1 Your army's morale
- **Choice:** Fight him where he stands among his guards, or pull him back to your own lines first.
- **Feedback:** He announces himself by name, and when he falls the message is shown to both armies.

### Defeat the commander

With enough officers down, the way to the enemy commander is open and the battle can be ended.

- **Costs:** 3 Officers beaten
- **Gives:** 1 Battles won, 1 to 3 Weapon parts
- **Feedback:** The victory screen, with the K.O. count and what was picked up.

### Improve the weapon

Turn what the officers dropped into a stronger weapon. Each level takes more. The entries of the series do this in different ways.

- **Costs:** 3 Weapon parts for each Weapon level
- **Gives:** 1 Weapon level
- **Choice:** Put the parts into reach, speed or power. Each changes how the next battle is fought.
- **Feedback:** The attack number goes up, and a longer combo opens.

## Rules

### Setting up

1. Pick an officer. The battle opens with both armies on the map and **Your army's morale** at 1.

### Playing

1. You **Sweep through a crowd** to fill the gauge and **Unleash the Musou attack** to spend it. With **Your army's morale** at 2 or more you may **Take on an officer**. After 3 **Officers beaten** you may **Defeat the commander**.

### Limits

1. A battle has a time limit, counted here as 12 **Time on the field**.

### Winning

1. The land is unified, in this sketch after 20 **Battles won**.

### Looking after the player

1. Each battle is a stage of its own, and the end of a stage is a place to stop.

## The player's journey

### Discovery

Within the first minute the player has knocked a hundred soldiers into the air.

- **Toy first:** Before any rules, hand over something that is pleasant to poke at.

### Onboarding

The first officer falls within five minutes.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

Battles won open new officers and new stages.

- **Locked door in plain sight:** The player sees something good early and understands what it takes to get it.

### Endgame

The same battles on a harder setting, for the rarest weapons.

- **Mastery marks:** Optional, harder ways to do something the player can already do.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 0 | `░░░░░░░░░░` |
| Development & Accomplishment | 8 | 10 | `██████████` |
| Empowerment of Creativity & Feedback | – | 10 | `██████████` |
| Ownership & Possession | 6 | 4 | `████░░░░░░` |
| Social Influence & Relatedness | – | 0 | `░░░░░░░░░░` |
| Scarcity & Impatience | – | 6 | `██████░░░░` |
| Unpredictability & Curiosity | 5 | 10 | `██████████` |
| Loss & Avoidance | – | 3 | `███░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 30 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Sweep through a crowd | 1 | 6 |
| Unleash the Musou attack | 1 | 5.1 |
| Take on an officer | 1 | 5.6 |
| Defeat the commander | 2 | 0.9 |
| Improve the weapon | 2 | 0.4 |

- `unified` (win) comes true in 100% of plays, typically in session 23.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One battle | The stage list, with the next battle open and the officer you levelled yesterday. | Sweep through a crowd | 100% |
| The armoury | The results screen after a battle lists the parts picked up and what they are short of. | Improve the weapon | 36% |

- 69% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Weapon parts, Weapon level, Battles won than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who plays one battle a night: holds

- The rule "unified" comes up in 99.5% of plays, wanted 90% to 100%
- The rule "unified" first comes up in session 23, wanted 18 to 28
- "Improve the weapon" first comes up in session 2, wanted 1 to 4
- 0% of plays run out of things to do, wanted none

### What if the weapon never got better?: holds

- The rule "unified" comes up in 0% of plays, wanted 0%
- "Battles won" at the end: 7, wanted 3 to 12
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
