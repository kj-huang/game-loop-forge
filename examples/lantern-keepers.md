# Lantern Keepers

The fog took your village's voices. Carry a lantern into it, bring the voices back one at a time, and decide which stories to light first.

**For:** Adults who play in the evening to wind down  
**Players:** 1 to 2  
**Session:** One walk into the fog, 15 to 20 minutes

## Loops

- **Step by step** (moment to moment): Walk on → again
- **One night** (one session): Step by step ×7 → Stand still and listen (if possible) → again
- **Wake the village** (long term): Light a home → again

```mermaid
flowchart LR
  r_light(["Light"])
  r_ember(["Embers"])
  r_voice(["Voices found"])
  r_home(["Homes lit"])
  a_walk["Walk on"]
  r_light --> a_walk
  a_walk --> r_ember
  r_home -. boosts .-> a_walk
  a_walk -. may cost .-> r_ember
  a_listen["Stand still and listen"]
  r_light --> a_listen
  a_listen --> r_voice
  a_light-home["Light a home"]
  r_voice --> a_light-home
  r_ember --> a_light-home
  a_light-home --> r_home
```

## Actions

### Walk on

Take one step into the fog and pick up any embers there.

- **Costs:** 1 Light
- **Gives:** 0 to 1 Embers for each Homes lit
- **Risk:** 15% chance to lose 2 Embers
- **Choice:** Follow the sound on the left or the glow on the right. You cannot go back for the other one tonight.
- **Feedback:** The fog pulls back one step and your footprints glow behind you.

### Stand still and listen

Spend light to find out whether a voice is near.

- **Costs:** 3 Light
- **Gives:** 1 Voices found (60% of the time)
- **Choice:** Listening burns the light you need to walk further.
- **Feedback:** The music drops away. Then there is a voice, or only the wind.

### Light a home

Give a voice back to its owner and light their window.

- **Costs:** 1 Voices found, 5 Embers for each Homes lit
- **Gives:** 1 Homes lit
- **Choice:** Two villagers are waiting. The one you light tonight changes what the other remembers.
- **Feedback:** The window turns gold and the villager says one line that only you will hear.

## Rules

### Setting up

1. Your own window is lit. The rest of the village is dark and silent, and one neighbour knocks on your door.

### Playing

1. Each **Walk on** burns 1 **Light**. With 3 or more left you may **Stand still and listen**. When the light is gone you wake up at home.
2. A second player can join as the echo. They see through the fog but cannot carry anything.

### Limits

1. You carry at most 80 **Embers**. Waking up at home never takes any from you.

### Winning

1. When **Homes lit** reaches 12 the fog lifts and the village sings.

### Looking after the player

1. Every night ends with the village going to sleep and the game suggesting that you do too. Nothing changes while you are away.

## The player's journey

### Discovery

The first screen is silent. The player makes the first sound.

- **Story hook:** Open on a problem that only this player can do something about.

### Onboarding

The first neighbour is lit within one night.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

The player starts to care who gets lit next.

- **Shared total:** Everyone's play adds to one number that is bigger than any one player.

### Endgame

With the village awake, the player leaves a lantern for someone else to find.

- **Secret:** A few things are never announced. Players find them and tell each other.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | 8 | 7 | `███████░░░` |
| Development & Accomplishment | – | 5 | `█████░░░░░` |
| Empowerment of Creativity & Feedback | – | 6 | `██████░░░░` |
| Ownership & Possession | 5 | 3 | `███░░░░░░░` |
| Social Influence & Relatedness | – | 2 | `██░░░░░░░░` |
| Scarcity & Impatience | – | 4 | `████░░░░░░` |
| Unpredictability & Curiosity | 6 | 10 | `██████████` |
| Loss & Avoidance | – | 5 | `█████░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 30 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Walk on | 1 | 7 |
| Stand still and listen | 1 | 1 |
| Light a home | 3 | 0.5 |

- `all-lit` (win) comes true in 100% of plays, typically in session 22.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One night | The evening itself. The lantern sits lit on the home screen, and the game sends no messages. | Walk on | 100% |
| Wake the village | A villager knocks on your door once you carry their voice and enough embers. | Light a home | 50% |

- 94% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Embers, Voices found, Homes lit than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Different people

- **A parent with ten minutes**: Plays once the children are asleep and is often called away. They get a short night: three steps before they listen, and a village of six homes. In the simulation: stops after 4 actions, steps.repeat is 3, all-lit.when is {"home":6}.
- **Someone who forgets to listen one night in five**: Plays in bed, half asleep, and walks until the light is gone. In the simulation: skips 20% of the optional steps.

| Who | win "all-lit" | Nothing left to do | The numbers are |
| --- | --- | --- | --- |
| The loops as written | 99.6%, session 22 | 0% | – |
| A parent with ten minutes | 87.4%, session 23 | 0% | a guess |
| Someone who forgets to listen one night in five | 91%, session 24 | 0% | a guess |

All of these people are guesses. The table shows what the rules do with these numbers. It does not predict what real people will do.

## Tests

### Someone who plays every night to the end: holds

- "Light a home" first comes up in session 3, wanted 1 to 5
- The rule "all-lit" comes up in 99.5% of plays, wanted 90% to 100%
- The rule "all-lit" first comes up in session 22, wanted 15 to 28
- 0% of plays run out of things to do, wanted none

### Someone who forgets to listen one night in five: holds

- The rule "all-lit" comes up in 91.5% of plays, wanted 75% to 100%
- 0% of plays run out of things to do, wanted none

### A parent who plays the short night: holds

- The rule "all-lit" comes up in 89.5% of plays, wanted 70% to 100%
- 0% of plays run out of things to do, wanted none

### What if the pouch only held 40 embers, as in the first version?: holds

- The rule "all-lit" comes up in 0% of plays, wanted 0%
- 0% of plays run out of things to do, wanted none

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
