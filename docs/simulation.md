# Simulating and testing a design

The forge can play your design hundreds of times before anyone builds it. You say what should happen for which kind of player, and it tells you whether it does. When you change a number later, the same tests tell you what you broke.

## See how it plays

```bash
node bin/forge.js play my-game.json
```

This plays the design 200 times and shows the typical amounts at a few points along the way, and how often each ending comes up. The simulated player follows the loops exactly. [How loops run](format.md#loops).

## Say what should happen

Run `test` on a design that has no tests yet, and it prints some that describe how the design plays today:

```bash
node bin/forge.js test my-game.json
```

Paste them just before the last `}` of the file, put a comma after the line above them, and change the numbers to what you **want**. In the playground, paste them into the box on the File tab. The Play it tab then has a button to run them. Here are two of the tests in [Lantern Keepers](../examples/lantern-keepers.md):

```json
"tests": [
  {
    "id": "patient-keeper", "name": "Someone who plays every night to the end",
    "expect": [
      { "of": "light-home", "first": [1, 5] },
      { "of": "all-lit", "share": [0.9, 1], "first": [15, 28] }
    ]
  },
  {
    "id": "forgetful-keeper", "name": "Someone who forgets to listen one night in five",
    "as": "forgetful",
    "expect": [{ "of": "all-lit", "share": [0.75, 1] }]
  }
]
```

The first one says that half of all players should have lit a home by session five at the latest. At least 90% of plays should be won, and the session by which half of them are won should lie between 15 and 28. The second one plays as someone described under `people`, which comes next. Run `test` again, and each line shows what was measured next to what you wanted.

[Every field of a test](format.md#tests).

## Think of different people

A design usually works for the person its designer had in mind. These players find the others:

| Player | In the file |
| --- | --- |
| In a hurry | `"player": { "stopsAfter": 4 }` |
| Forgets things | `"player": { "skips": 0.3 }` |
| Never does one of the things, such as trading or inviting friends | `"player": { "avoids": ["trade"] }` |
| Pays | `"player": { "pays": 20 }` |
| Has less than others | `"change": { "evening.start": 1 }` |

A player who avoids a step without `?` stops the round there. Add `?` to the step if the rest can go on without it.

If your game sells something, test a player who pays and one who does not, and write down how far apart you want them to be.

Every test also fails when a player runs out of things to do. If that is meant to happen, say how often with `stuck`.

## Give people their own scenario

Different people can also play under different rules. Write each of them down under `people`, with their situation, how they behave, and what is different for them. Then put them side by side:

```bash
node bin/forge.js people my-game.json
```

If the design has no people yet, this prints a few to start from. All their numbers are guesses, and they say so.

In Lantern Keepers, a night is seven steps into the fog and then a moment to listen. Someone who is called away after four actions never gets to listen, so they never find a voice and never win. A shorter walk alone does not save them either: 30 nights are not enough to light twelve homes that way. With a shorter walk **and** a smaller village they get there:

```json
"people": [
  {
    "id": "busy-parent", "name": "A parent with ten minutes",
    "scenario": "Plays once the children are asleep and is often called away.",
    "player": { "stopsAfter": 4 },
    "change": { "steps.repeat": 3, "all-lit.when": { "home": 6 } },
    "basis": "guess"
  }
]
```

```text
Who                         win "all-lit"       Nothing left to do   The numbers are
The loops as written        99.6%, session 22   0%                   –
A parent with ten minutes   87.4%, session 23   0%                   a guess
```

The session is the typical one among the plays that get there. Read it together with the percentage: a small share of lucky plays can look fast.

The last column is there so that nobody mistakes a guess for a finding. Start with guesses. When you have asked people or watched them play, correct the numbers, set `basis` to `asked` or `measured`, and write how you know in `because`.

To hold the design to a result for one of them, name them in a test: `"as": "busy-parent"`. [Every field of a person](format.md#people).

## Try several values

```bash
node bin/forge.js compare examples/lantern-keepers.json ember.cap 40 60 80
```

```text
ember.cap                 40       60                80
win "all-lit"             never    99%, session 22   100%, session 22
Light at the end          0        0                 0
Embers at the end         40       5                 18
Voices found at the end   10       3                 2
Homes lit at the end      9        12                12
Tests that hold           2 of 4   4 of 4            4 of 4
```

A field is an id and a name, such as `coin.cap`, `walk.gains.ember` or `steps.repeat`. Write a range in quotation marks: `"[1,6]"`. Nothing in the file is changed. The tests are played with less repetition here than by `test`, so take the last row as a quick look.

## How sure is a result?

Each test is played 1,000 times, in five groups of 200 with different luck. The middle one of the five results counts. When the five disagree about whether a test holds, the result is marked as a **close call**: another roll of the dice could turn it around. Widen the range, or move the design away from the edge.

The same file always gives the same result on the same version of the forge.

## In a build

`test` exits with 1 when a test fails, and `check` does so when a design has errors. If you keep designs in a GitHub repository, this runs both on every push:

```yaml
name: Designs
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: node bin/forge.js check my-game.json
      - run: node bin/forge.js test my-game.json
```

This assumes your design is in a copy of this repository. `test --json` prints the results for other programs. When the file has problems, it prints the same as `check --json`.

## With an AI

[Your own MCP server](../README.md#build-your-own-mcp-server) has the same tools. An AI app can change a number, run the tests, read what failed and try again.

An AI can also make a failing test pass by loosening the test. The server's instructions tell it not to do that without asking you. When it saves a design with different tests, the tool's answer names them and tells the AI to let you know. This is a reminder and not a lock, so look at the tests yourself before you rely on them.

## From JavaScript

```js
import { compareValues, runTests, simulate, suggestTests } from './src/index.js';

const results = runTests(design);
const hurried = simulate(design, { player: { stopsAfter: 4 }, sessions: 10, seed: 7 });
const runs = compareValues(design, 'ember.cap', [40, 60, 80]);
```

These expect a design without file problems. `findFileProblems(design)` returns an empty list when there are none.

## What it cannot tell you

- Simulated players do not plan, learn or get bored. A test that holds means the numbers work out. It does not mean people will enjoy it, or come back.
- Players are simulated one at a time. Trading, teamwork and competition only show up as amounts.
- The ranges are your judgement. The forge has no opinion on how long a game should last.
