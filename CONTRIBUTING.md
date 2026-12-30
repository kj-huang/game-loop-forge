# Contributing

Issues and pull requests are welcome in English or 繁體中文.

**New here?** [Your first pull request](docs/first-pull-request.md) ([繁體中文](docs/first-pull-request.zh-TW.md)) shows how to add a card, an example or a translation in your browser, without programming. The rest of this page is for changes to the code.

## Run it

```bash
npm install
```

```bash
npm test
```

The forge itself needs no packages. `npm install` only fetches what the MCP tests use.

## Where things are

| To change | Edit |
| --- | --- |
| A mechanic card | `data/cards.json` |
| A starter loop | `data/archetypes.json` |
| The words that explain a drive or phase | `data/octalysis.json` |
| The conditions and goals of a country | `data/nationcraft.json`, and the ids in `src/design.schema.json` |
| A check | `src/checks.js`, and add a case to `test/checks.test.js` |
| The file format | `src/design.schema.json` and `docs/format.md` |
| How tests are run and judged | `src/harness.js` |
| What a new MCP server contains | `templates/mcp/` |
| A prompt in the prompt book | `docs/prompt-book.md` |
| What an AI is told before it helps | `.claude/skills/`, one folder for each part of the prompt book |

`docs/checks.md`, `docs/cards.md`, `docs/nation.md` and the Markdown files in `examples/` are generated. After changing data or checks, run `npm run docs`.

## What makes a good check

- **An error** is a contradiction in the file. If anyone could reasonably disagree, it is not an error.
- **A warning** is a structural problem that a player would run into.
- **A question** is everything that comes from theory or taste. Phrase it as a question the designer can answer.
- Every check says where the idea comes from. "This project's own rule" is an honest answer.
- Every starter with every pair of drives must still come out without errors or warnings. The tests check this.

## Writing about other people's work

- Use your own words. Do not paste text, technique lists or images from Yu-kai Chou's site or books, or from anyone else's. The [notice](NOTICE.md) explains why.
- Link to a source you have read. If you have only read a summary, say so.
- Do not score a real country. Examples use invented ones.
- Say what the evidence is. A designer's advice and a controlled study are both useful, and they are different things.

## Translations

`README.md` and `README.zh-TW.md` say the same things, and so do the two versions of `docs/first-pull-request.md`. If you change one and cannot write the other, mention that in the pull request and someone will help.

Be kind. The [code of conduct](CODE_OF_CONDUCT.md) says what that means here.
