# The prompt book

Prompts to copy into an AI app while you design with the forge. They are sorted by five parts of a game: its players, its experiences, its business, its feedback and its process. Each one asks for numbers that the forge can measure, and for a plain statement of what it cannot.

## How to use it

1. **Give the AI the forge.** Any of these works:
   - [Your own MCP server](../README.md#build-your-own-mcp-server), connected to an AI app. The prompts then use its tools.
   - An AI coding tool opened in a copy of this repository. It can run `node bin/forge.js` itself, and Claude Code also loads the [five skills](#the-skills-behind-the-prompts) by itself.
   - Any chat. Paste your design file and [the format](format.md) first, run the commands yourself, and paste back what they print.
2. **Replace everything in [square brackets].**
3. **Read what comes back as a draft.** Ask where each number came from: measured by the forge, chosen by you, or assumed.

Three things to hold an AI to, whichever prompt you use:

- It must not give your design a score for fun, quality or engagement. The forge has none, on purpose.
- It must not loosen a test to make it pass without asking you. Look at `tests` yourself after it has saved a design.
- It must say when an idea comes from theory and how well that theory is supported. [Where the ideas come from](theory.md).

## Start here

**A first design**

```text
Help me design [a cooperative card game about a night market] for [two to four friends on one evening].
Ask me up to five questions first. Then make a first design with the forge, check it, simulate it,
and tell me: what contradicts itself, what will probably not work, and what only I can decide.
Do not tell me whether it is fun.
```

**A full pass over a design I already have**

```text
Read my design [name or file]. Go through it five times, once for each of these: the players, the
experiences, the business, the feedback and the process. For each one, give me one table of numbers
the forge measured, the one change you would try first, and the question you most want me to answer.
Keep measured, chosen and assumed numbers apart.
```

## 1. Player types

*Interactions, motivations, communities. Skill: `forge-player-types`.*

**Who is this for, and who is left out?**

```text
Read my design [name]. Name five different people who might play it: say in one sentence what each
wants from it, what they would skip, what they would never do, and how long they stay in one sitting.
Include at least two people I am likely to have forgotten. Then write each person as a test in the
design, ask me for the result I want for each, and run the tests.
```

**Motivations into numbers**

```text
For each of the eight Core Drives, tell me what my design [name] actually contains that pulls on it,
and compare that with the numbers I set in "drives". Where I aimed at a drive and the design does not
deliver it, suggest one mechanic card and show what the check says after you add it.
```

**The spread between players**

```text
Run my design [name] as its fastest and its slowest kind of player. Tell me in which session each
reaches [the main goal], and divide one by the other. I want the slowest to need at most [two] times
as long. If that does not hold, try three single-number changes with compare and show me the table.
```

**What players do to each other**

```text
List every action in [name] where one player's move changes what another player has or can do.
For each one: who is affected, did they agree to it, and how does the game play for someone who
refuses to do it? Test that last question with a player who avoids the action.
```

**A goal for a whole community**

```text
My design [name] has a goal that players reach together: [describe it]. Work out how many sessions it
takes with [10], [100] and [1,000] players if [half] of them turn up each time. Take the typical
gain per session from the simulation and show the sum. Tell me which of these numbers are assumptions.
```

## 2. Experiences

*Story, worldview, characters, arts, spaces. Skill: `forge-experiences`.*

**Story beats with a schedule**

```text
Here is the story of my game: [a few sentences]. Turn it into six to ten beats. Tie each beat to an
amount in my design [name] so that it happens because the player played, and write it as a rule with
a "when". Ask me by which session each beat should have happened, add that as a test, run it, and show
me the longest stretch of sessions in which nothing happens.
```

**Does every word belong to this world?**

```text
The world of my game believes this: [one or two sentences]. Read every resource, action and rule in
[name] aloud, in your head, as someone who lives there. List the names and sentences that such a
person would not say, and suggest a replacement for each. Change nothing but wording.
```

**A character as a number**

```text
I want the player to build a relationship with [a character]. Add it to [name] as a resource named
after the relationship, with the actions that raise or lower it and three turning points as rules.
Then use compare to show how many sessions each turning point takes at three different speeds.
```

**Where the art budget goes**

```text
For every action in [name], work out how many times a player sees its feedback over a whole game:
times per session from the simulation, multiplied by the number of sessions. Sort the list. Mark every
action near the top whose "feedback" is thin, and every action that has none.
```

**Spaces and doors**

```text
List every place in [name] that the player has to open, in the order the simulation opens them, with
the session for each. Tell me where two open at once and where the wait is longest. Suggest one change
that evens it out, and show the list again after it.
```

**Do the four parts tell one story?**

```text
The theme of my game in one sentence: [sentence]. Take the rules, the story, the look and sound, and
what it is built with, one at a time. For each, say what in [name] supports the theme and what works
against it. This is a conversation. Do not score anything.
```

## 3. Business metrics

*How everyone comes out ahead. Skill: `forge-business-metrics`.*

**The ledger**

```text
Make a ledger for my design [name] with one row for each party: a player who never pays, a player who
pays, me as the maker, the community, and [anyone else]. For each: what they give, what they get, in
which unit, and the one number that must not go wrong. Fill in every cell the forge can measure and
mark the others as mine to answer.
```

**How far does money move a player?**

```text
Test [name] twice: as someone who never pays, and as someone who pays [20]. Tell me in which session
each reaches [the main goal], how much the paying player spent, and what they could not have got
without paying. I want a non-paying player to finish in at most [1.5] times as many sessions. Write
that into the tests.
```

**The maker's sums, three ways**

```text
I will give you three guesses for how many players are still there on day 1, day 7 and day 30:
[low], [middle], [high]. With income per active player per day of [amount] and a cost of [amount] to
find one player, work out average days played, lifetime value and what is left over, for each guess.
Show the sums. Say clearly that these are my assumptions, and that the forge measures none of them.
```

**Who loses?**

```text
Using the ledger and the sums for [name], take the worst of the three cases and tell me which party
ends worst off and why. Then tell me whether my income depends on anything the care checks warn
about. If it does, propose a version that earns in another way, and show what the tests say about it.
```

**Read it as a parent**

```text
Children or teenagers may play [name]. Go through every action that involves money, a random result,
a timer or a loss for staying away. For each, say what a parent would want to know and which care
rule would answer it. Do not tell me whether it is legal. Tell me what to check with someone who knows.
```

## 4. Feedback mechanisms

*Learning curves, wins, feedback loops, prompts, hooks. Skill: `forge-feedback`.*

**The win ladder**

```text
List every win in [name] in three sizes: minor (within a moment loop), medium (within a session) and
major (over the long run). For each, give the measured number: times per session, share of sessions,
or the session by which half the players have it. Then tell me how many minor wins come before a
medium one, how many medium before a major one, and the longest run of sessions without a medium or
major win.
```

**The teaching order**

```text
For every action in [name], find the session in which a typical player first does it. Sort the list
and show how many new actions arrive in each session. I want at most [two] new things per sitting in
the first [three] sittings. Suggest the smallest change that gets there.
```

**Does the challenge keep up?**

```text
Show me how the amounts in [name] move over the whole game. Tell me which ones flatten, which climb
steadily and which run away, and for each cost, whether it grows with what the player holds.
Simulated players do not learn, so tell me what I should measure about learning in a playtest.
```

**Snowball or catch-up?**

```text
For each resource in [name] that the player keeps between sessions, compare a player who starts with
none and one who starts with [10]. Divide the difference at the end by the difference at the start.
Tell me where a lead grows, where it shrinks and where the start does not matter, and ask me which
I intended.
```

**Prompts**

```text
List every loop in [name] that the player has to start, with what prompts it. For each: did the
player choose this prompt or is it sent at them, in what share of sessions can they take the first
step when it arrives, and what happens if they ignore it?
```

**Hooks, and whom they serve**

```text
Read the "Coming back" part of the report for [name] and explain the four numbers in plain words.
Then ask me the two questions that matter: would I use this myself, and does it leave the player
better off? Help me write my answers as a care rule, and add a point where the game tells the player
they can stop. Remind me what these numbers cannot predict.
```

## 5. Game process and rules

*Game testing, simulations, technologies, interfaces, mechanisms. Skill: `forge-game-process`.*

**Rules nobody can argue about**

```text
Read every rule in [name] as two players who disagree. For each rule, tell me what they could argue
about, and rewrite it so they cannot. Keep my voice, use {id} for everything the rule names, and
change no numbers.
```

**A new mechanism**

```text
I want to add this to [name]: [describe the mechanism]. Write down what goes in, what comes out and
what the player decides. Look for a mechanic card that already does it. Add it as actions, resources
and rules, then check and simulate, and tell me what it changed in the tests I already had.
```

**Read the simulation with me**

```text
Simulate [name] and walk me through the result line by line. For each number say what it means, what
kind of player produced it, and one thing it cannot tell me. Point out any result that is a close
call.
```

**One number at a time**

```text
[The main goal] in [name] comes too [late]. Find the three numbers most likely to move it. For each,
try three values with compare and show me the tables. Change nothing in the file until I pick one.
```

**A playtest that brings numbers back**

```text
Plan a playtest of [name] with [four] people for [45 minutes]. Tell me what to give them, what to
watch, and what to write down so that I can bring it back as numbers: when they stop, what they skip,
what they never try, where they argue, and how long one action takes. Give me a sheet to fill in.
```

**After the playtest**

```text
Here are my notes from playtesting [name] with [number] people: [notes]. Turn what I saw into tests
with players like the real ones, run them, and show me where the people I imagined and the people I
met differ. Next to each number, write how many people it comes from.
```

**What has to be built**

```text
From [name], list what the technology has to do, whether it is cards on a table or a server: what
has to be remembered between sessions, where chance is needed and of which kind, what needs a clock,
what has to reach another player, and what touches money. Count the items.
```

**What has to be on screen**

```text
For each action in [name], list what the player must be able to see at the moment they decide, and
what must visibly change afterwards. Mark anything the player decides on and cannot see. Order the
actions by how often they are done per session, most often first.
```

## The skills behind the prompts

A skill is a page of instructions an AI reads before it helps with one kind of work. There is one for each part of this book, in [`.claude/skills/`](../.claude/skills/):

| Skill | Use it for |
| --- | --- |
| [`forge-player-types`](../.claude/skills/forge-player-types/SKILL.md) | Players, what they do, why they play, and communities |
| [`forge-experiences`](../.claude/skills/forge-experiences/SKILL.md) | Story, worldview, characters, arts and spaces |
| [`forge-business-metrics`](../.claude/skills/forge-business-metrics/SKILL.md) | Who gives and gets what, and whether everyone comes out ahead |
| [`forge-feedback`](../.claude/skills/forge-feedback/SKILL.md) | Learning curves, wins, feedback loops, prompts and hooks |
| [`forge-game-process`](../.claude/skills/forge-game-process/SKILL.md) | Rules, mechanisms, simulation, playtests, technology and interfaces |

Claude Code finds them by itself when it is opened in this repository. For another AI app, paste the page in before you ask, or add it wherever that app keeps its instructions.

## What no prompt can do

- Tell you whether the game is fun. Only people playing it can.
- Tell you whether anyone comes back, pays or forms a habit. The simulated player turns up every time.
- Replace a playtest. The prompts in part 5 are there to get you to one sooner.
