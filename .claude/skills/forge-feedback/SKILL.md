---
name: forge-feedback
description: Measure what a Game Loop Forge design gives back to the player - learning curves, small, medium and large wins, feedback loops, prompts and hooks. Use when someone asks about pacing, rewards, difficulty, snowballing, catching up, notifications, habit or what brings players back.
---

# Feedback mechanisms: learning curves, wins, loops, prompts, hooks

Feedback is what the game says back after the player acts. This skill counts it at three sizes, checks that it arrives in a sensible order, and looks at what it does to the next round.

## Ground rules

- Read `CONTRIBUTING.md`, `NOTICE.md` and `docs/theory.md` before changing a check or the data.
- Never give a design a fun score.
- Every number is either **measured** by the forge, **chosen** by the designer, or **assumed**. Say which.
- Do not loosen a test to make it pass. Ask the designer first.
- Name the source of an idea and how strong its evidence is. The list is in [docs/theory.md](../../../docs/theory.md#the-skills-and-the-prompt-book).

## Wins at three sizes

The three sizes follow the three loop scales of the format. The pairing is this project's own.

| Win | Where it is in the file | Measure |
| --- | --- | --- |
| Minor | An action in a `moment` loop that gains something and has `feedback` | Times per session: `perSession` |
| Medium | What a `session` loop ends on, or a rule that `ends` the session | Share of sessions it happens in, and `perSession` |
| Major | A `win` rule, or a milestone in a `long` loop | Share of plays: `share`. Session by which half have it: `first` |

Make the **win ladder**: one row per win, with its size and its measure. Then work out two ratios, minor wins per medium win and medium wins per major win, and the longest run of sessions with no medium or major win. The forge has no opinion on the right ratios. Ask the designer what they want and write it as a test.

A medium or major win that comes up in fewer plays than the designer expects is `goal-out-of-reach` or `out-of-reach` waiting to be found.

## Learning curves

Simulated players do not learn, so the forge cannot draw a learning curve. It can show the two things a curve depends on:

- **When each new thing arrives.** For every action, measure `first`. Sort the list. This is the teaching order. Count the new actions per session and ask the designer for the most they would put in one sitting.
- **Whether asks rise with means.** As the player gets stronger, costs should move too. Run `forge compare` on a cost, or write costs with `per`, and read from `forge play` whether the amounts flatten, climb steadily or run away (`snowball`, `pile-up`).

People get faster with practice, and the gain per round shrinks as they go. So a challenge that stays the same becomes easier in fact, and one that rises by the same step each time becomes harder. How quickly real players of this game learn is something only a playtest shows. Record it there and bring it back as numbers.

Cards: `first-win`, `visible-progress`, `rising-challenge`, `new-verb`, `mastery-marks`, `safe-failure`.

## Feedback loops

A reinforcing loop gives more to whoever has more. A balancing loop holds a player back as they get ahead, or helps one who is behind.

To see which one a design has, give one player a head start and compare the ends:

```bash
node bin/forge.js compare <file> <resource>.start 0 10
```

Gap ratio = the difference at the end ÷ the difference at the start. Above 1, the lead grew, so the loop reinforces. Below 1, it shrank, so the loop balances. Near 0, the start does not matter. Ask the designer which they intended for this resource.

In the file, a gain with `per` on something the player keeps is the usual reinforcing loop. A `cap`, an upkeep cost and a price that rises with what you hold are the usual balancing ones.

## Prompts

A prompt is what tells the player to start a loop now. Every loop that is not a step of another loop should have a `prompt`. For each one, ask:

- Is it something the player set up or chose, or something sent at them?
- When it arrives, can the player take the first step? The forge measures the share of sessions in which that step happens (`prompt-without-ability`).
- What happens if they ignore it? If the answer is a loss, see `punishes-absence`.

## Hooks

Every report shows four numbers under "Coming back": the prompt, how often the first step is possible, the share of actions whose result is not known in advance, and the first session a player ends with more of something that lasts. The checks are `no-prompt`, `prompt-without-ability`, `fixed-results`, `nothing-kept` and `habit-unexamined`.

When all four parts are present, the design may form a habit. Ask whom the habit serves, and write the answer as a `care` rule, together with a point where the game tells the player they can stop (`no-stopping-point`).

These numbers describe what waits for a player who returns. They do not predict that anyone will. The models behind them are practitioners' tools without a controlled study of the whole cycle. See [docs/theory.md](../../../docs/theory.md#what-brings-people-back).

## Steps

1. Run `forge check`, `forge play` and `forge report` on the design.
2. Make the win ladder and the two ratios.
3. Make the teaching order.
4. Run the head-start comparison for each resource the player keeps.
5. Go through the prompts, then the four numbers under "Coming back".
6. Put every target the designer agrees to into `tests`, so the next change is measured against it.

## What this cannot tell you

- Whether feedback feels good. Timing, sound and animation live outside the file.
- How fast real players learn, or whether they come back.
- Whether a habit is good for the person who has it.
