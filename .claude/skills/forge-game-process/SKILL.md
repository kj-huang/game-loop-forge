---
name: forge-game-process
description: Take a Game Loop Forge design from first rules to a tested prototype - rules and mechanisms, simulation, playtesting with people, and what the technology and the interface must handle. Use when someone asks how to write rules, run or read a simulation, plan a playtest, or work out what to build.
---

# Game process and rules: mechanisms, simulation, testing, technology, interfaces

This skill runs the working loop of the forge and keeps each step honest: rules that can be played, a simulation that is read correctly, a playtest that brings numbers back, and a list of what has to be built.

## Ground rules

- Read `CONTRIBUTING.md`, `NOTICE.md` and `docs/theory.md` before changing a check or the data.
- Never give a design a fun score.
- Every number is either **measured** by the forge, **measured with people**, **chosen** by the designer, or **assumed**. Say which.
- Do not loosen a test to make it pass. Ask the designer first.
- An error is a contradiction in the file. A warning is a structural problem. Anything from theory or taste is a question.

## The working loop

1. **Start.** `node bin/forge.js new <file>`, or `forge_new_design`. Pick a starter and up to three Core Drives.
2. **Check.** `node bin/forge.js check <file>`. Fix errors first, then warnings. Answer each question, or put it in `accept` with a reason.
3. **Play.** `node bin/forge.js play <file>`. Read the amounts over time and how often each ending comes up.
4. **Test.** Write what should happen for different people in `tests`, then `node bin/forge.js test <file>`.
5. **Tune.** `node bin/forge.js compare <file> <field> <values...>` tries several values for one number and changes nothing.
6. **Write it up.** `node bin/forge.js report <file>` gives a document to hand to playtesters.
7. **Playtest with people**, bring the numbers back, and go to step 2.

Change one number at a time, and run the tests after each change.

## Rules

- Write each rule the way you would read it aloud, and use `{id}` for every resource or action it names.
- Give each rule its `type`: `setup`, `turn`, `limit`, `score`, `win`, `lose`, `end` or `care`.
- A rule the simulation should recognise needs a `when`. A number means "at least", and `atMost` means the opposite.
- Read each rule and ask what two players could argue about. The check `vague-rule` finds some of these, and a person finds the rest.
- A design needs a beginning (`no-setup`) and an ending or a score (`no-goal`).

## Mechanisms

A mechanism is a rule plus the amounts it moves. The mechanic cards are starting points: `node bin/forge.js cards [drive]` lists them, and each carries a first rule. When a design needs one that is not there, write it in `ownCards` so it travels with the file.

For every mechanism, write down three things: what goes in, what comes out, and what decision the player makes. An action without a decision in a loop without one is `no-decision`.

## Reading the simulation

- The simulated player follows the loops exactly, never plans, never learns and never gets bored. It finds dead ends well and predicts skilled play badly.
- Each test is played 1,000 times in five groups. A result marked as a close call could turn around with other luck. Widen the range or move the design away from the edge.
- Players are simulated one at a time, so trading, teamwork and competition appear only as amounts.
- The same file gives the same result on the same version of the forge.

## Playtesting with people

The simulation answers "do the numbers work out". A playtest answers everything else. Plan it so that it brings numbers back:

| Watch for | Record | Then put it in the file as |
| --- | --- | --- |
| When people stop | Median number of actions before they put it down | `tests[].player.stopsAfter` |
| What people forget or skip | Skipped optional steps ÷ optional steps offered | `tests[].player.skips` |
| What people never try | Actions nobody used | `tests[].player.avoids` |
| Where people argue or ask | The rule, word for word | A rewritten rule `text` |
| How long one action takes | Seconds, by stopwatch | A note for the time sums |
| What people say they felt | Their words, unedited | `journey` goals, or nothing |

Then run the tests again with the players you observed in place of the ones you imagined. A small playtest gives rough numbers, so write the number of people next to each one.

## Technology

Read off what the technology has to do from the file. It is the same list for a card table and for a server:

- **State to keep**: one item per resource. Those without `resets` must survive between sessions.
- **Chance**: every range, `chance` and `risk` needs dice, a shuffled deck or a random number generator. Say which, because a deck remembers what was drawn and dice do not.
- **Time**: every loop of scale `long`, and every `prompt` that depends on a time of day, needs a clock or a calendar.
- **Other people**: every action that affects another player needs a way to reach them.
- **Money**: every resource of kind `money` needs payment, receipts, refunds and a spending limit.

Count the items. The count is a first measure of how much there is to build, and it grows with every resource added.

## Interfaces

For each action, list what the player must be able to see at the moment they decide: everything in its `needs` and `costs`, what it could gain, and its `risk`. Then list what must change in front of them afterwards: its `feedback` and each amount that moved.

- An amount the player decides on but cannot see is a hidden rule.
- The actions done most often per session (`perSession`) need the shortest path to reach.
- Every loop with a `prompt` needs a place where that prompt appears, and a way to turn it off.

## In a build

`check` exits with 1 when a design has errors, and `test` when a test fails. [docs/simulation.md](../../../docs/simulation.md#in-a-build) has a workflow that runs both on every push.

## What this cannot tell you

- Whether the game is fun. Only people playing it can.
- Whether tactical, spatial or social play works. The format covers amounts and repetition.
- Which engine or tools to choose.
