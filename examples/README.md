# Examples

Every example is one JSON file and a report generated from it. Open the report to read the design, and the file to change it.

```bash
node bin/forge.js test examples/age-of-empires-2.json
```

## Made up for this project

| Example | What it is | What it shows |
| --- | --- | --- |
| [Night Market](night-market.md) | A board game for one evening | A game with no long loop, decided on purpose |
| [Lantern Keepers](lantern-keepers.md) | A quiet video game | A cap that made the game impossible to finish, and the test that caught it |
| [Riverholds](riverholds.md) | A real-time strategy game | Small loops inside one match, and six kinds of player who end at different ranks |
| [Slow Reader](slow-reader.md) | A reading app | A product that borrows from games without pressure |
| [Ready Together](ready-together.md) | A nationwide programme | The part for whole countries |
| [Gem Rush](gem-rush.md) | A pushy mobile game | What the checks say when nearly everything is wrong |

### The loops of Riverholds, drawn

![The loops of Riverholds. Inside one match, workers gather food, wood and gold, and food pays for more workers. Wood builds houses, which give the beds that new workers need. Food and gold pay for the next age, which makes soldiers stronger. Soldiers storm keeps for stars. Between matches, stars buy a higher rank, and a higher rank faces stronger keeps.](riverholds-loops.svg)

The loop on the left is the only part that grows by itself. Everything to its right spends what that loop earns, and the ladder is the one thing that pushes back. The chart is drawn by hand from [the file](riverholds.json), so when a number there changes, [the drawing](riverholds-loops.svg) has to change with it. Every report also has a chart that is generated from its file.

## Readings of real games

These nine are readings of games that exist. Each file describes how the loops of one game feed each other, in our own words, the way a player might sketch it after many hours with the game. They are analysis, and none of them is the game, a clone of it or anything its makers have seen.

**The numbers are a sketch.** They are scaled down and chosen so that the simulator can play the loops. They are not taken from the games, and a result here says nothing certain about the real thing. Where a file leaves out or simplifies something, its rules and `notes` say so.

Each reading is built around a **booster**: something the player earns that changes how the next round is played. The idea is Yu-kai Chou's, and [the theory page](../docs/theory.md#how-loops-and-economies-work) says where we read it. Each file ends with a test that takes the booster away, so you can see what the loop is worth without it.

| Game | Loop shape | The booster | Without it, in this sketch |
| --- | --- | --- | --- |
| [Age of Empires II](age-of-empires-2.md) | An economy that feeds itself inside one match, until the population limit | Villagers bring in the food that pays for villagers | The match is never won |
| [Rome: Total War](rome-total-war.md) | Turns on a campaign map, with a battle inside each siege | Settlements pay the taxes that fund the next siege | About a third of campaigns are won |
| [Grand Theft Auto V](gta-5.md) | An open city where missions and setups lead up to heists | Guns and cars raise what a mission pays | No heist ever opens |
| [Overcooked! 2](overcooked-2.md) | A team against the clock, with a hand-off at every step | Stars open levels with new tricks | With levels half as long, about a third finish |
| [Poly Bridge](poly-bridge.md) | Build, break, learn, build again | What each collapse teaches | With two tries a sitting, the campaign is not finished in twenty sittings |
| [NBA 2K14](nba-2k14.md) | One player's career, graded possession by possession | Rating raises the grade, the grade pays for rating | The career never gets there |
| [MVP Baseball 2005](mvp-baseball-2005.md) | An uncertain duel inside a club that you build | Called-up hitters score the runs that fill the till | Half of all seasons end without a pennant |
| [Counter-Strike: Global Offensive](csgo.md) | A round economy inside a match, and ranks outside it | Money buys rifles, and rifles win the rounds that pay | Without the loss bonus, almost no match is won |
| [真・三國無雙 (Dynasty Warriors)](dynasty-warriors.md) | One against many, with drops that make the next battle bigger | The weapon multiplies every swing | Seven battles won out of the twenty needed |

The names of these games belong to their owners. They are used here only to say which game is being discussed, and the [notice](../NOTICE.md#games-named-in-the-examples) says more.

## What these readings cannot show

The simulated player does every step in order and makes no clever choices. In all nine games, most of what a real player enjoys is skill: aim, timing, reading an opponent, seeing where a bridge will fail. A file can only hold that as a chance or an amount. [Poly Bridge](poly-bridge.md) says so in its `notes`, and accepts one check for that reason. Read the numbers as a sketch of how the loops feed each other.

## Add your own

[Your first pull request](../docs/first-pull-request.md) shows how.
