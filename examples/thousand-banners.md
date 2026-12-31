# Thousand Banners

One hero against an army. You cut through crowds to fill a gauge, spend it to break the enemy's nerve, and then face their officers one by one. What they drop makes tomorrow's battle bigger.

**For:** People who want to feel powerful for half an hour  
**Players:** 1 to 2  
**Session:** One battle, 20 to 30 minutes

## Loops

- **One push** (moment to moment): Sweep through a crowd → Unleash the special attack (if possible) → Take on an officer (if possible) → again
- **One battle** (one session): One push ×6 → Break the commander (if possible) → again
- **The armoury** (long term): Forge the weapon → again

```mermaid
flowchart LR
  r_minute(["Time on the field"])
  r_ko(["Soldiers swept aside"])
  r_morale(["Your army's morale"])
  r_officer(["Officers beaten"])
  r_part(["Weapon parts"])
  r_weapon(["Weapon level"])
  r_field(["Battles won"])
  a_sweep["Sweep through a crowd"]
  r_minute --> a_sweep
  a_sweep --> r_ko
  r_weapon -. boosts .-> a_sweep
  a_rally["Unleash the special attack"]
  r_ko --> a_rally
  a_rally --> r_morale
  a_duel["Take on an officer"]
  r_minute --> a_duel
  r_morale -. needed .-> a_duel
  a_duel --> r_officer
  a_duel --> r_part
  a_duel -. may cost .-> r_morale
  a_take-field["Break the commander"]
  r_officer --> a_take-field
  a_take-field --> r_field
  a_take-field --> r_part
  a_forge["Forge the weapon"]
  r_part --> a_forge
  a_forge --> r_weapon
```

## Actions

### Sweep through a crowd

Wade into a formation. A better weapon clears more of it with each swing.

- **Costs:** 1 Time on the field
- **Gives:** 20 to 40 Soldiers swept aside for each Weapon level
- **Choice:** Clear the gate your allies are stuck at, or run for the supply camp behind the lines.
- **Feedback:** Bodies fly, the counter in the corner spins and the special gauge fills.

### Unleash the special attack

Empty the gauge in one move that clears the screen and lifts your whole army.

- **Costs:** 100 Soldiers swept aside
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

### Break the commander

With enough officers down, the enemy commander comes out and the battle can be ended.

- **Costs:** 3 Officers beaten
- **Gives:** 1 Battles won, 1 to 3 Weapon parts
- **Feedback:** The enemy banners fall across the whole map at once.

### Forge the weapon

Turn parts into a stronger weapon. Each level takes more.

- **Costs:** 3 Weapon parts for each Weapon level
- **Gives:** 1 Weapon level
- **Choice:** Put the parts into reach, speed or power. Each changes how the next battle is fought.
- **Feedback:** The weapon gets a new name and a new last hit on its combo.

## Rules

### Setting up

1. Pick a hero. The battle opens with your army holding one gate and **Your army's morale** at 1.

### Playing

1. You **Sweep through a crowd** to fill the gauge and **Unleash the special attack** to spend it. With **Your army's morale** at 2 or more you may **Take on an officer**. After 3 **Officers beaten** you may **Break the commander**.

### Limits

1. A battle lasts 12 **Time on the field**. At sunset both armies withdraw, and you keep the **Weapon parts** you found.

### Winning

1. The land is at peace after 20 **Battles won**.

### Looking after the player

1. You can leave a battle at any time and keep what you picked up. Losing a battle costs nothing, and the game marks the end of each battle as a place to stop.

## The player's journey

### Discovery

The first thirty seconds are one hero and five hundred soldiers, and no tutorial.

- **Toy first:** Before any rules, hand over something that is pleasant to poke at.

### Onboarding

The first officer falls within five minutes.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

Each battle won opens a new hero or a new road on the map.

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
| Unleash the special attack | 1 | 5.1 |
| Take on an officer | 1 | 5.6 |
| Break the commander | 2 | 0.9 |
| Forge the weapon | 2 | 0.4 |

- `unified` (win) comes true in 100% of plays, typically in session 23.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One battle | The map of the campaign, with the next battle lit and the hero you levelled yesterday standing on it. | Sweep through a crowd | 100% |
| The armoury | The results screen after a battle lists the parts picked up and what they are short of. | Forge the weapon | 36% |

- 69% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Weapon parts, Weapon level, Battles won than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Tests

### Someone who plays one battle a night: holds

- The rule "unified" comes up in 99.5% of plays, wanted 90% to 100%
- The rule "unified" first comes up in session 23, wanted 18 to 28
- "Forge the weapon" first comes up in session 2, wanted 1 to 4
- 0% of plays run out of things to do, wanted none

### What if the weapon never got better?: holds

- The rule "unified" comes up in 0% of plays, wanted 0%
- "Battles won" at the end: 7, wanted 3 to 12
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
