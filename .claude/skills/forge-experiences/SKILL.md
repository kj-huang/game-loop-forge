---
name: forge-experiences
description: Tie a game's story, worldview, characters, art and spaces to the numbers of a Game Loop Forge design, so their pacing can be simulated. Use when someone works on narrative, setting, characters, look and sound, or levels and places.
---

# Experiences: story, worldview, characters, arts, spaces

The forge cannot read a story or look at a picture. It can say **when** a player meets each piece and **how often**. This skill turns the experience into a schedule and a count, and leaves the quality to people.

## Ground rules

- Read `CONTRIBUTING.md`, `NOTICE.md` and `docs/theory.md` before changing a check or the data.
- Never give a design a fun score, and never grade a story or a style.
- Every number is either **measured** by the forge, **chosen** by the designer, or **assumed**. Say which.
- Do not loosen a test to make it pass. Ask the designer first.
- Name the source of an idea and how strong its evidence is. The list is in [docs/theory.md](../../../docs/theory.md#the-skills-and-the-prompt-book).

## What each idea becomes

| Idea | In the design file | What the forge then measures |
| --- | --- | --- |
| Story | A beat is a `rule` with a `when`, or an action that can only happen once its `needs` are met | The session by which half of all players have reached the beat: `first` |
| Worldview | `pitch`, the `setup` rules, the `meaning` drive, every `name` and `does` | Whether starter wording is left: `stock-wording`. Whether the drive is delivered: `aim-missed` |
| Characters | A resource of kind `progress`, such as trust in one person, and the actions that change it | The amount after a given session: `amount` with `at` |
| Arts | `feedback` on every action | Actions without any: `silent-action`. How often each one is seen: `perSession` |
| Spaces | A place is a resource that is unlocked, or an action that `needs` one | The session each place opens: `first` |

## Steps

1. **Ask for the theme in one sentence.** Everything below is checked against it.
2. **List the beats.** For story, characters and spaces, write each moment the player should remember as a rule or an action with a threshold. Use `{id}` in rule text so renaming never breaks it.
3. **Give each beat a window.** Ask the designer by which session it should have happened, and write it as `"expect": [{ "of": "<beat>", "first": [earliest, latest] }]`.
4. **Run the tests** and make the beat table: beat, session wanted, session measured.
5. **Find the gaps.** Sort the beats by measured session and subtract neighbours. Report the longest stretch with no beat. Ask the designer how long a stretch they accept.
6. **Count exposure.** For each action, times seen in a whole game = measured `perSession` × `lasts`. Sort from most to least. This is the order in which art, sound and writing get seen.
7. **Check the four parts against the theme.** Rules, story, look and sound, and what it is built with: does each one support the sentence from step 1? This is a conversation, and nothing is scored.

## Story

A story the player moves through needs something to move. Tie beats to amounts the loops already change, so the story advances because the player played. A beat tied to nothing is a cutscene: say so in the rule and leave `when` out.

Opening beats belong to the Discovery and Onboarding phases of `journey`. The cards `story-hook`, `teaser` and `secret` are starting points.

## Worldview

The worldview is what the world of the game holds to be true and worth doing. Write it into the `setup` rules and the `pitch`, then read every resource and action name aloud and ask whether someone living in that world would use that word. Cards that give play a larger purpose: `pick-a-side`, `shared-total`, `leave-a-mark`.

A worldview can ask real things of real people. If the game tells players their effort serves a cause, say in a `care` rule what happens to that effort.

## Characters

A character the player has a relationship with is a number that changes. Name the resource after the relationship and not after the person, for example "Mira's trust". Write its turning points as rules with thresholds. Then run `forge compare <file> <action>.gains.<resource> <values...>` to see how fast each relationship moves.

## Arts

Every action's `feedback` is one thing someone has to draw, animate, record or write. The exposure count from step 6 says which of them the player meets a thousand times and which only once. Spend accordingly, and ask the designer about any action seen very often whose feedback is a single line.

## Spaces

Draw the spaces from the file: each loop is a place the player stays for its `scale`, and each unlock is a door. List the doors in the order the tests open them. Two doors in one session and none for the next ten is a pacing problem the beat table will show. Cards: `hidden-map`, `locked-door`, `home-base`.

## What this cannot tell you

- Whether the story moves anyone or the art is good.
- Whether the pieces fit together. Schell's four elements and the aesthetics of MDA are ways to talk about it, and only players settle it.
- Anything about where things are on a map. The format counts amounts and has no positions.
