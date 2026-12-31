# Examples

Every example is one JSON file and a report generated from it. Open the report to read the design, and the file to change it.

```bash
node bin/forge.js test examples/four-ages.json
```

## Made up for this project

| Example | What it is | What it shows |
| --- | --- | --- |
| [Night Market](night-market.md) | A board game for one evening | A game with no long loop, decided on purpose |
| [Lantern Keepers](lantern-keepers.md) | A quiet video game | A cap that made the game impossible to finish, and the test that caught it |
| [Slow Reader](slow-reader.md) | A reading app | A product that borrows from games without pressure |
| [Ready Together](ready-together.md) | A nationwide programme | The part for whole countries |
| [Gem Rush](gem-rush.md) | A pushy mobile game | What the checks say when nearly everything is wrong |

## Loop shapes from well-known kinds of game

These nine are invented games. Each borrows the shape of the loops from a kind of game that many people know, and the last column names a game of that kind. They are not copies: the names, settings, rules and numbers are ours, no publisher has seen them, and the numbers do not describe how the named games really work.

Each one has a **booster**: something the player earns that changes how the next round is played. The idea is Yu-kai Chou's, and [the theory page](../docs/theory.md#how-loops-and-economies-work) says where we read it. Each file ends with a test that takes the booster away, so you can see what the loop is worth without it.

| Example | Loop shape | The booster | Without it | A game of this kind |
| --- | --- | --- | --- | --- |
| [Four Ages](four-ages.md) | An economy that feeds itself inside one match, until housing runs out | Villagers bring in the food that pays for villagers | The match is never won | Age of Empires II |
| [Eagle Roads](eagle-roads.md) | Turns on a map, with a battle inside each siege | Provinces pay the taxes that fund the next siege | About a third of campaigns are won | Rome: Total War |
| [Quiet Getaway](quiet-getaway.md) | An open city where small jobs lead up to big ones | The garage raises what every small job pays | The big job never opens | Grand Theft Auto V |
| [Full Plates](full-plates.md) | A team against the clock, with a hand-off at every step | Stars open kitchens with new tricks | With levels half as long, about a third finish | Overcooked! 2 |
| [Paper Span](paper-span.md) | Build, break, learn, build again | What each collapse teaches | With two tries a sitting, the atlas is not finished in twenty sittings | Poly Bridge |
| [Sixth Man](sixth-man.md) | One player's career, graded possession by possession | Skill raises the grade, the grade pays for skill | The story never ends | NBA 2K14 |
| [Summer Pennant](summer-pennant.md) | An uncertain duel inside a club that you build | Called-up hitters score the runs that fill the till | Half of all seasons end without a pennant | MVP Baseball 2005 |
| [Last Round](last-round.md) | A round economy inside a match, and a ladder outside it | Money buys rifles, and rifles win the rounds that pay | Without the loser's bonus, almost no match is won | Counter-Strike: Global Offensive |
| [Thousand Banners](thousand-banners.md) | One against many, with drops that make tomorrow's battle bigger | The weapon multiplies every swing | Seven battles won out of the twenty needed | 真・三國無雙 (Dynasty Warriors) |

The names in the last column belong to their owners and are used only to say which kind of game is meant.

## What these examples cannot show

The simulated player does every step in order and makes no clever choices. In all nine, most of what a real player enjoys is skill: aim, timing, reading an opponent, seeing where a bridge will fail. The file can only hold that as a chance or an amount. [Paper Span](paper-span.md) says so in its `notes`, and accepts one check for that reason. Read the numbers as a sketch of how the loops feed each other.

## Add your own

[Your first pull request](../docs/first-pull-request.md) shows how.
