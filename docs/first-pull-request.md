# Your first pull request

English | [繁體中文](first-pull-request.zh-TW.md)

You can add something useful here without programming and without installing anything. You need a GitHub account and a browser. A pull request is a suggested change: nothing happens to the project until somebody has looked at it, so you cannot break anything.

Not sure what to pick? The [issues marked "good first issue"](https://github.com/kj-huang/game-loop-forge/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) are small and explained. Write a comment on the one you want, so that nobody else starts on it.

Cards and examples are in English. If you would rather write in 繁體中文, do so, and we will help with the English.

## Add a mechanic card

A card is one common mechanic with a rule that people can start from. [Read a few](cards.md) to see the tone.

1. Open [data/cards.json](https://github.com/kj-huang/game-loop-forge/blob/main/data/cards.json) and click the pencil. The first time, GitHub asks you to click **Fork this repository**. That makes your own copy of the project, called a fork.
2. Find the cards with the same `drive` as yours. Copy one whole card, from `{` to `},`, and paste it right above the last card of that drive.
3. Change the text:

| Field | What goes there |
| --- | --- |
| `id` | A short name in small letters with hyphens, such as `shared-total`. No other card may have it. |
| `name` | The name people read. |
| `drive` | The drive it leans on most: `meaning`, `accomplishment`, `creativity`, `ownership`, `social`, `scarcity`, `unpredictability` or `avoidance`. |
| `also` | Other drives it touches. Leave the field out if there are none. |
| `phases` | When it fits: `discovery`, `onboarding`, `scaffolding` or `endgame`. One or more. |
| `what` | One sentence on what happens. |
| `ruleType` | `setup`, `turn`, `limit`, `score` or `care`. |
| `rule` | The rule as you would read it aloud at the table. |

A few cards have one more field, `pressure`. Use it only if your card works by hurrying people (`"pressure": "time"`) or by costing them something when they stay away (`"pressure": "absence"`). If the card you copied has it and yours does neither, delete that field.

Then [send it](#send-it).

## Add an example

An example is a finished design. Your own game is welcome, and so is a traditional one that belongs to nobody, such as mancala or hide-and-seek.

1. Open the [playground](https://kj-huang.github.io/game-loop-forge/), choose the starter that is closest to your game, and forge a design.
2. Make it yours. The **Loops** tab changes the loops and their steps, **Actions and resources** changes what players do and the amounts, and **Rules** changes the pitch and the rules. Everything else is in the text on the **File** tab. [The format](format.md) explains each part. When you rename or remove something, the page lists every place that still uses it, and you can work through that list one by one.
3. Answer the questions until the page says "Nothing to fix". When something is meant to be that way, click **This is on purpose**, give your reason and click **Accept**.
4. Read the whole design once more. "Nothing to fix" only means that the parts fit together, so names and rules from the starter can still be there. Look at the `journey` part near the end of the file too, because only the File tab shows it.
5. Copy everything in the box on the **File** tab.
6. On GitHub, [create a new file](https://github.com/kj-huang/game-loop-forge/new/main/examples). If GitHub asks, click **Fork this repository** first. Name the file after your game, such as `hide-and-seek.json`, and paste.

While the page shows an error, it does not remember your changes. Click **Save the design** before you close or reload it. **Open a design** brings the file back.

Then [send it](#send-it).

## Suggest a starter loop

A starter is a design that others build on, so it has to work with every pair of drives. The easy way is to add your design as an example, and to say in the pull request that it could be a starter. We help with the rest.

If you have [Node.js](https://nodejs.org), you can do it all yourself, [on your own computer](#if-you-work-on-your-own-computer). Copy a starter in `data/archetypes.json`, change it, and run `npm test`. The test says which pair of drives does not work yet, and why.

## Translate

1. Open [README.md](https://github.com/kj-huang/game-loop-forge/blob/main/README.md) and copy it with the **Copy raw file** button above the text.
2. [Create a new file](https://github.com/kj-huang/game-loop-forge/new/main). If GitHub asks, click **Fork this repository** first. Name the file with the code of your language, such as `README.ja.md`, and paste.
3. Translate the text, and leave commands, ids and links as they are. For the drives, use the names that are already known in your language, if there are any.

We add the link to your translation in the other READMEs. Then [send it](#send-it).

## Send it

1. Click **Commit changes**. Say in a few words what you added, such as "Add a card for quiet teamwork".
2. Click **Propose changes**, then **Create pull request**.
3. Answer the short questions in the text box, and click **Create pull request** once more. Now it is sent.

Then we look at it, usually with a question or a suggestion. The first time, a maintainer also has to start the automatic tests.

**The tests may turn red, and that is fine.** They run on four systems, so one small thing gives you four red marks, with names such as "test (ubuntu-latest, 24)". After a new card or example, the reason is nearly always "generated pages are up to date", which you can see when you open one of them. Some pages are written by a script, and we run that for you. If you have Node.js, `npm run docs` does it.

**If much more is red, it is usually a comma or a quotation mark.** Look near the top of the details for `SyntaxError`. It names a line in the file, and the mistake is on that line or just above it. Inside a text, use single quotation marks, or write `\"` for a double one.

**To change something you have sent,** open your pull request, click **Files changed**, then the three dots beside the file and **Edit file**. When you commit there, the pull request updates itself. Or ask us to do it.

## If you work on your own computer

You need this for a starter loop or a change to the code, and it takes [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22.13 or newer.

1. [Fork the project](https://github.com/kj-huang/game-loop-forge/fork). That makes your own copy on GitHub.
2. Download your copy. Put your GitHub name in the address:

```bash
git clone https://github.com/YOUR-NAME/game-loop-forge.git
```

```bash
cd game-loop-forge
```

```bash
npm install
```

3. Start a branch, a separate line of work for this one change:

```bash
git switch -c my-change
```

4. Make your change and run `npm test`.
5. Send it to your copy:

```bash
git add --all
```

```bash
git commit -m "Say what you changed"
```

```bash
git push -u origin my-change
```

6. Open your copy on GitHub, click **Compare & pull request**, answer the short questions and click **Create pull request**.

## Use your own words

Do not copy text, lists or pictures from Yu-kai Chou's site or books, or from anybody else's. [Why, and what counts](../CONTRIBUTING.md#writing-about-other-peoples-work). What you add is shared under the [MIT Licence](../LICENSE), like the rest of the project.

Stuck? Ask in the issue or the pull request, in English or 繁體中文. Unfinished work is welcome.
