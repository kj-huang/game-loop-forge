---
name: forge-player-types
description: Turn the people a game is for into numbers a Game Loop Forge design can be tested against. Use when someone asks about player types, what players do with the game and each other, their motivations, or communities.
---

# Player types: interactions, motivations, communities

A player type is useful here only when it can be played. This skill turns each kind of person into a row of numbers in the design file, lets the forge play the design as that person, and reports what held.

## Ground rules

- Read `CONTRIBUTING.md`, `NOTICE.md` and `docs/theory.md` before changing a check or the data.
- Never give a design a fun score, and never rank player types as better or worse.
- Every number is either **measured** by the forge, **chosen** by the designer, or **assumed**. Say which.
- Do not loosen a test to make it pass. Ask the designer first.
- Name the source of an idea and how strong its evidence is. The list is in [docs/theory.md](../../../docs/theory.md#the-skills-and-the-prompt-book).

## What each idea becomes

| Idea | In the design file | What the forge then measures |
| --- | --- | --- |
| Why this person plays | `drives`, a number from 0 to 10 for each Core Drive aimed at | Whether the design delivers it: `aim-missed`, `one-note`, `pressure-heavy`, `reward-heavy` |
| How long they stay in one sitting | `tests[].player.stopsAfter` | Wins, amounts and dead ends for someone who leaves early |
| What they forget or leave out | `tests[].player.skips`, a chance from 0 to 1 | The same, for someone unreliable |
| What they never do | `tests[].player.avoids`, a list of action ids | Whether the game still works without trading, fighting, inviting |
| Whether they pay | `tests[].player.pays` | How far paying moves them ahead |
| What they start with | `tests[].change`, for example `{ "coin.start": 1 }` | Whether someone with less can still get there |
| How many play together | `players.min`, `players.max` | Nothing directly. See "Communities" below. |

## Steps

1. **Name three to five people.** Ask the designer who must be able to enjoy this, and who is likely to be left out. One sentence each.
2. **Describe each one twice.** First by motive: which two or three Core Drives pull them. Then by behaviour: what they do, skip, avoid and spend. The lenses below help to find people the designer did not think of.
3. **Write each person as a test.** Use `forge test` on a design without tests to get a first set, then set `player` and `expect` for each person. The ranges in `expect` are the designer's wishes, so ask for them.
4. **Run it.** `node bin/forge.js test <file>`, or `forge_run_tests` on an MCP server.
5. **Report one table**: person, share of plays that reach the main goal, the session by which half have reached it, share that run out of things to do.
6. **Work out the spread.** Divide the slowest person's session by the fastest person's session for the same goal. Ask the designer what spread they accept, and write the answer down as a test. The forge has no opinion on it.

## Lenses for finding people

These are ways to think of players you forgot. None of them is a measuring instrument, and the mapping to the file is this project's own.

| Lens | It sorts by | A way to play it in the forge |
| --- | --- | --- |
| Bartle's four types (1996) | Acting or interacting, with the world or with other players | For each type, list the actions that type would never bother with and put them in `avoids` |
| Yee's motivation components (2006) | Achievement, social and immersion motives, each with sub-motives | Set `drives` for each component in turn and see which actions and cards carry it |
| Self-determination theory in games (Ryan, Rigby and Przybylski, 2006) | Competence, autonomy and relatedness | Competence: every action has `feedback` and an early win. Autonomy: actions have a `choice`, steps can be skipped with `?`. Relatedness: at least one action involves another person. |

A person is usually a mix. Yee measured motives as separate scales, so write "high on achievement, low on social", and not "an achiever".

## Interactions

List every pair of actions where one player's action changes what another player has or can do. For each, write in the action's `does` who is affected, and ask whether the other player agreed to it. An action that takes from another player belongs in a test with `avoids`, so the designer sees how the game plays for someone who refuses to do it.

## Communities

The forge plays one player at a time, so a community shows up only as amounts. Do the sums by hand and say that they are sums:

- **A shared goal.** Sessions needed = goal ÷ (players × share who turn up × typical gain per session). The typical gain comes from `forge play`. The share who turn up is an assumption until there are real players.
- **Roles.** If the group needs a role, such as a mentor or a host, test a player who `avoids` that role's action. The group should still be able to finish.
- **Size.** Check the sum above at `players.min` and at `players.max`. A goal sized for the largest group is out of reach for the smallest.

Cards that lean on other people: `bring-a-friend`, `mentor`, `team-goal`, `small-league`, `show-and-tell`, `shared-total`.

## What this cannot tell you

- Which types your real players are. That takes a survey or play data.
- Whether a community forms, or is kind. People decide that, and so do your moderation rules.
- Whether competition, teamwork or trading feel good. The forge only sees the amounts they move.
