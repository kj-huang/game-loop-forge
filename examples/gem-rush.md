# Gem Rush

A deliberately bad design. It copies the habits of pushy mobile games so that you can see what the checks say about them.

**For:** Everyone, including teenagers  
**Players:** 1  
**Session:** As long as possible

## Loops

- **Grind** (moment to moment): Auto-battle → again
- **Daily visit** (one session): Grind ×10 → Buy gems (if possible) → Refill stamina (if possible) → Summon a hero (if possible) → again

```mermaid
flowchart LR
  r_euro(["Euros"])
  r_gem(["Gems"])
  r_stamina(["Stamina"])
  r_gold(["Gold"])
  r_hero(["Heroes"])
  r_ticket(["Event tickets"])
  a_battle["Auto-battle"]
  r_stamina --> a_battle
  a_battle --> r_gold
  r_hero -. boosts .-> a_battle
  a_battle --> r_ticket
  a_buy-gems["Buy gems"]
  r_euro --> a_buy-gems
  a_buy-gems --> r_gem
  a_refill["Refill stamina"]
  r_gem --> a_refill
  a_refill --> r_stamina
  a_summon["Summon a hero"]
  r_gem --> a_summon
  a_summon --> r_hero
```

## Actions

### Auto-battle

Tap once. The heroes fight without you.

- **Costs:** 1 Stamina
- **Gives:** 10 Gold for each Heroes, 1 Event tickets
- **Feedback:** Numbers fly out of the enemies.

### Buy gems

Pay for a pack of gems. No pack matches the price of anything in the shop.

- **Costs:** 5 Euros
- **Gives:** 90 Gems
- **Feedback:** Fireworks.

### Refill stamina

Pay gems to keep playing.

- **Costs:** 20 Gems
- **Gives:** 5 Stamina
- **Feedback:** The stamina bar fills up.

### Summon a hero

Pay gems for a random hero.

- **Costs:** 50 Gems
- **Gives:** 1 Heroes (6% of the time)
- **Feedback:** A long animation, whatever comes out.

## Rules

### Limits

1. Miss a day and the login streak starts again from zero.

### Winning

1. Own 50 **Heroes** to finish the album.

## The player's journey

### Discovery

*Why would someone try this at all?*

- **Rising threat:** A visible danger gets closer unless the player acts.

### Onboarding

*How do they learn the rules and get a first win?*

### Scaffolding

*What keeps the regular loop worth repeating?*

- **Seasons:** The rules or goals change for a while, then change again.

### Endgame

*Why does someone who has seen everything stay?*

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 1 | `█░░░░░░░░░` |
| Development & Accomplishment | – | 3 | `███░░░░░░░` |
| Empowerment of Creativity & Feedback | 7 | 0 | `░░░░░░░░░░` |
| Ownership & Possession | – | 0 | `░░░░░░░░░░` |
| Social Influence & Relatedness | – | 0 | `░░░░░░░░░░` |
| Scarcity & Impatience | 9 | 7 | `███████░░░` |
| Unpredictability & Curiosity | – | 7 | `███████░░░` |
| Loss & Avoidance | 8 | 5 | `█████░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 30 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Auto-battle | 1 | 5 |
| Buy gems | never | 0 |
| Refill stamina | never | 0 |
| Summon a hero | never | 0 |

- `winning` (win) never comes true.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| Daily visit | A notification every three hours says that your energy is full and a chest is waiting. | Auto-battle | 100% |

- 0% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Gems, Gold, Heroes, Event tickets than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

## Probably will not work as written

- **A loop does not feed itself** (`open-loop`). Nothing gained in "Grind" ever changes the next round of it. Let something this loop produces make its own actions cheaper, stronger or newly possible.
- **A loop asks for no decision** (`no-decision`). No step in "Grind" gives the player a trade-off. Pick one step and write its "choice": two options that are both tempting, where taking one costs you the other.
- **A loop asks for no decision** (`no-decision`). No step in "Daily visit" gives the player a trade-off. Pick one step and write its "choice": two options that are both tempting, where taking one costs you the other.
- **Something is earned and never used** (`no-sink`). Players earn Gold and can never use it. Add something worth buying with it, or change its kind to "progress" if it is meant to pile up.
- **Something is earned and never used** (`no-sink`). Players earn Event tickets and can never use it. Add something worth buying with it, or change its kind to "progress" if it is meant to pile up.
- **An action almost never happens** (`out-of-reach`). "Refill stamina" happened in 0% of the simulated plays over 30 sessions, by players who never pay. Lower what it costs, speed up what pays for it, or put its loop earlier.
- **An action almost never happens** (`out-of-reach`). "Summon a hero" happened in 0% of the simulated plays over 30 sessions, by players who never pay. Lower what it costs, speed up what pays for it, or put its loop earlier.
- **An ending is almost never reached** (`goal-out-of-reach`). The win rule "winning" came true in 0% of the simulated plays over 30 sessions, by players who never pay. Bring the target closer, or add a loop that moves the player towards it.
- **Real money leads to a random result** (`paid-chance`). Euros → Gems → "Summon a hero", and what comes out is random. You also expect minors to play. Sell the item itself, or let random rewards only be earned. If you keep it: publish the odds, guarantee a result after a set number of tries, and never offer it to minors.
- **Real money buys progress** (`paid-progress`). Euros → Gems → Heroes: money ends up as Heroes. Sell things that change how the game looks, or whole new content. Keep progress and winning for play.
- **The design sells the cure for its own limit** (`paid-relief`). Euros → Gems → Stamina: Stamina runs out, and more of it is for sale. Make the limit part of the fun and do not sell it, or remove it.
- **Nothing limits what a player can spend** (`no-spending-limit`). No care rule mentions {euro}. What stops someone from spending too much? Add a care rule that mentions the money resource: a cap, a running total and an easy way to undo a purchase.
- **Staying away may cost the player** (`punishes-absence`). The design uses "Streak" and "Seasons", and no care rule says what happens to someone who takes a break. Pause instead of punishing, allow free repairs, and write that down as a care rule.

## Questions to answer

- **A time scale has no loop** (`missing-scale`). There is no long-term loop. Does this game need one? Describe what repeats at this scale, or accept this check and say why the game does without it.
- **Nothing says how play begins** (`no-setup`). What does a new player have, and see, at the very start? Add a setup rule: what the player starts with and what they see first.
- **A phase of the journey is empty** (`empty-phase`). Onboarding: How do they learn the rules and get a first win? Pick one card for the phase, or say in its "goal" what carries the player through.
- **A phase of the journey is empty** (`empty-phase`). Endgame: Why does someone who has seen everything stay? Pick one card for the phase, or say in its "goal" what carries the player through.
- **The design does not deliver a drive you aimed for** (`aim-missed`). You aim for 7 on Empowerment of Creativity & Feedback and the design shows 0. Where can two good players do completely different things and both be right? Add a card for this drive to an action the player repeats, or lower the aim.
- **Most of the pull is pressure** (`pressure-heavy`). 83% of the pull is scarcity, surprise or loss (Black Hat). How does the player feel an hour after stopping? After each moment of pressure, give the player something that shows mastery, choice or meaning.
- **The whole cycle is here, and nothing says whom it serves** (`habit-unexamined`). "Daily visit" has a prompt, the design leans on surprise, and players keep something from session 1. Would the player thank you for this habit? Add a care rule: what the habit gives the player, and how they silence the prompts or stop without losing what they kept.

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
