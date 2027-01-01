# Game Loop Forge

English | [繁體中文](README.zh-TW.md)

[![listed on skills.pub](https://skills.pub/api/claim/badge?repo=kj-huang%2Fgame-loop-forge)](https://skills.pub/en/repo/kj-huang/game-loop-forge)

Design the rules and loops of a game from the reasons people play. Then check and simulate them before you build anything.

**[Try it in your browser](https://kj-huang.github.io/game-loop-forge/)**. There is nothing to install and no account.

[![A short recording of the playground: naming a game, forging a first design, seeing its loops side by side and as rings, then reading what 200 simulated plays found](docs/playground.gif)](https://kj-huang.github.io/game-loop-forge/)

You choose a starter loop and up to three reasons people should want to play. The forge writes a first set of rules that already runs. It then lists what contradicts itself, what runs out, and what only you can decide. A design can have as many loops as the game needs, and the playground shows how they feed each other.

> The reasons come from the eight Core Drives of the [Octalysis Framework](https://yukaichou.com/) by Yu-kai Chou. This is not an official Octalysis project, and Yu-kai Chou has not reviewed it. His site asks for a licence for commercial use of the framework. Read [NOTICE.md](NOTICE.md) before you use this in paid work.

## Try it

The [playground](https://kj-huang.github.io/game-loop-forge/) runs in your browser. Your design stays there until you save it as a file.

With [Node.js](https://nodejs.org) 22.13 or newer, one command asks a few questions and writes a first design. There is nothing to download first:

```bash
npx game-loop-forge new my-game.json
```

```bash
npx game-loop-forge check my-game.json
```

The other commands on this page work the same way: where it says `node bin/forge.js`, you can type `npx game-loop-forge`. Only the ones that name a file under `examples/` need a copy of this project.

To run your own copy of the playground or change the forge itself, you need [Node.js](https://nodejs.org) 22.13 or newer. Download this project (on GitHub: Code → Download ZIP, then unzip it) or clone it with `git clone https://github.com/kj-huang/game-loop-forge.git`. Then open a terminal in that folder. There is nothing else to install.

```bash
npm start
```

This starts your own copy of the playground. Open the address it prints.

Prefer a terminal? This asks a few questions and writes a design:

```bash
node bin/forge.js new my-game.json
```

```bash
node bin/forge.js check my-game.json
```

`play` simulates the design, `report` turns it into a Markdown document, and `node bin/forge.js` lists everything else.

## What it catches

[Lantern Keepers](examples/lantern-keepers.md) is one of the examples here. In its first version a player could carry 40 embers, and lighting the last home cost 44. Every rule read well on paper. The forge played it 200 times and answered:

```text
warning  The win rule "all-lit" came true in 0% of the simulated plays over 30 sessions.
```

In the finished example the pouch holds 80, and a typical player wins in session 22.

There are three kinds of findings:

| | Meaning |
| --- | --- |
| **Error** | The design contradicts itself. |
| **Warning** | It will probably not work as written. |
| **Question** | Theory has something to ask, and "yes, on purpose" is a fine answer. |

You can accept a warning or a question and write down why. The reason stays in the file with the design. [All the checks, with their sources](docs/checks.md).

There is no fun score. The forge finds holes in a design. Only people playing it can tell you whether it is good.

## Test it with different players

Write down what should happen for someone in a hurry, someone who forgets things, or someone who pays. The forge plays the design 1,000 times as each of them and tells you what holds:

```bash
node bin/forge.js test examples/lantern-keepers.json
```

People can also differ in their situation and in the rules they play by. Describe each one under `people`, and see who gets there and who is left behind:

```bash
node bin/forge.js people examples/lantern-keepers.json
```

You can also try several values for one number before you change it:

```bash
node bin/forge.js compare examples/lantern-keepers.json ember.cap 40 60 80
```

[How to describe people, write tests, run them in a build and use them with an AI](docs/simulation.md).

## How a design looks

A design is one JSON file. Resources are what the rules count, actions are what the player does, and loops are the order actions repeat in.

```json
{
  "resources": [
    { "id": "light", "name": "Light", "kind": "limit", "start": 10, "resets": true },
    { "id": "ember", "name": "Embers", "kind": "spend" }
  ],
  "actions": [
    {
      "id": "walk", "name": "Walk on",
      "does": "Take one step into the fog and pick up any embers there.",
      "costs": { "light": 1 }, "gains": { "ember": [0, 2] },
      "choice": "Follow the sound on the left or the glow on the right."
    }
  ],
  "loops": [
    { "id": "steps", "name": "Step by step", "scale": "moment", "steps": ["walk"], "repeat": 7 }
  ]
}
```

- [Every field of the format](docs/format.md)
- [The mechanic cards](docs/cards.md): common mechanics, each with a starting rule
- Finished examples: [a board game](examples/night-market.md), [a video game](examples/lantern-keepers.md), [a reading app](examples/slow-reader.md), [a nationwide programme](examples/ready-together.md), and [a game that gets nearly everything wrong](examples/gem-rush.md)
- [Nine readings of real games](examples/README.md#readings-of-real-games), from Age of Empires II to 真・三國無雙: how the loops of each feed one another, with sketch numbers that are not the games' own

## Designing for a whole country

This part is optional. If your players are the people of a country, region or city, start like this:

```bash
node bin/forge.js new my-programme.json --starter join-see-shape --nation "Name of the place"
```

The forge then also asks which goals come first, which conditions could stop you, who tried this before, and who is easiest to leave out. It adds a rule that taking part is voluntary. The conditions and goals come from the [Nationcraft Framework](https://yukaichou.com/nationcraft-framework/), also by Yu-kai Chou. [How it works](docs/nation.md).

## Build your own MCP server

This part is optional. [MCP](https://modelcontextprotocol.io) lets an AI app such as Claude, Cursor or VS Code use tools on your computer. One command makes a server that belongs to you:

```bash
node bin/forge.js mcp ../my-forge
```

Then, inside the new folder:

```bash
npm install
```

```bash
npm run try
```

The folder's own README has the settings to paste into your AI app, with your paths already filled in. After that you can say *"help me design a cooperative card game about a night market"*, and the AI will forge, check, simulate and test it with you.

You can shape the server without touching the forge itself:

| To add | Do this |
| --- | --- |
| A starter loop | Put any finished design in `my-starters/` |
| A mechanic card | Add it to `my-cards.json` |
| A tool | Write it in `my-tools.js`, which contains a working example |

The server runs on your computer, opens no network connection, and only writes to its `designs/` folder. What a tool returns is sent to the AI app you connected.

## Design with an AI: skills and a prompt book

This part is optional. The [prompt book](docs/prompt-book.md) has prompts to copy into an AI app, sorted by five parts of a game:

| Part | What the prompts turn into numbers |
| --- | --- |
| Player types | Who plays, what they do and skip, why they play, and what a community needs |
| Experiences | When the player meets each piece of story, character, art and space, and how often |
| Business metrics | Who gives and gets what, so that players, makers and the community all come out ahead |
| Feedback mechanisms | Learning curves, small, medium and large wins, feedback loops, prompts and hooks |
| Game process and rules | Rules, mechanisms, simulation, playtests, technology and interfaces |

Behind each part is a skill, a page of instructions an AI reads before it helps. The five are in [`.claude/skills/`](.claude/skills/). Claude Code loads them by itself in a copy of this repository, and you can paste one into any other AI app. They add no checks and no scores. They tell the AI to keep measured, chosen and assumed numbers apart.

## Use it in a build

`check` exits with 1 when a design has errors, and `test` does so when a test fails. Add `--strict` to `check` to fail on warnings too, and `--json` to either for output another program can read. To use the forge from JavaScript, import `forge`, `checkDesign`, `simulate`, `runTests` and `writeReport` from [src/index.js](src/index.js).

## What this is based on

The Core Drives explain motivation. The checks on loops and economies come from other work, including Adams and Dormans on game economies, Daniel Cook on loops, and Salen and Zimmerman on rules. The checks on what brings a player back follow B.J. Fogg's Behavior Model and Nir Eyal's Hook Model, and count their parts from the simulated plays. The skills and the prompt book borrow a few more ideas about players and practice, which the same page lists. Researchers still describe the Octalysis Framework as lacking empirical validation, so the forge uses it to ask questions and never to grade. [Sources, limits and what we decided ourselves](docs/theory.md).

## Contribute

You can add a mechanic card, an example or a translation in your browser, without programming. [Your first pull request](docs/first-pull-request.md) shows how, and the [good first issues](https://github.com/kj-huang/game-loop-forge/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) are a place to start. [CONTRIBUTING.md](CONTRIBUTING.md) is for changes to the code.

Thank you to [everyone who has contributed](https://github.com/kj-huang/game-loop-forge/graphs/contributors). If the forge helped you, a star helps others find it.

The code and text in this repository are under the [MIT Licence](LICENSE). That licence does not cover the Octalysis Framework or the Nationcraft Framework. See [NOTICE.md](NOTICE.md).
