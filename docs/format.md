# The design file

One JSON file holds one design. The [schema](../src/design.schema.json) is the exact definition, and editors such as VS Code will complete field names if you point `$schema` at it.

Every resource, action, loop, rule and card has an `id`. Ids use lower-case letters, digits and hyphens. Resources, actions, loops and rules share one set of ids, and cards have their own. Everything except a rule also has a `name`, which is what people read.

## The top level

| Field | | |
| --- | --- | --- |
| `format` | required | Always `1`. |
| `title` | required | What the game is called. |
| `kind` | required | `game`, or `product` for something useful that borrows from games. |
| `pitch` | required | Who the player is, what they do, and why they care. |
| `resources`, `actions`, `loops`, `rules` | required | See below. |
| `players` | | `who` it is for, `min` and `max` players, and `minors`: `true` when children or teenagers are likely to play. |
| `session` | | What one sitting looks like, in words. |
| `lasts` | | How many sessions the whole game should last. The simulation plays this many. Default 30. |
| `drives` | | How strongly each Core Drive should pull, from 0 to 10. See below. |
| `journey` | | What carries the player through each phase. |
| `ownCards` | | Mechanic cards you wrote yourself. |
| `accept` | | Checks you have read and decided against. |
| `people` | | Who plays, in which situation, and what is different for them. |
| `tests` | | What should happen for different players. |
| `nation` | | Only for designs meant for a whole country, region or city. |

## Resources

Everything the rules count: coins, health, cards, turns, trust.

```json
{ "id": "coin", "name": "Coins", "kind": "spend", "start": 3, "cap": 20 }
```

- `kind` is one of:
  - `spend`: earned in order to be used up
  - `progress`: meant to pile up, such as score or level
  - `limit`: caps how much you can do, such as energy, turns or health
  - `money`: real money
- `start` is the amount at the very beginning. Default 0.
- `cap` is the most a player can hold.
- `resets` is `true` when it returns to `start` at the beginning of every session.
- `notes` is for you. The forge ignores it.

## Actions

What the player does. Think of verbs.

```json
{
  "id": "serve", "name": "Serve the queue",
  "does": "Earn one coin for each dish on your grill.",
  "costs": { "turn": 1 },
  "gains": { "coin": { "amount": 1, "per": "dish" } },
  "choice": "Serve now, or cook one more dish first.",
  "feedback": "Coins cross the table to your stall."
}
```

- `does` is what happens, in one plain sentence.
- `needs` are amounts the player must have. They are not used up.
- `costs` are used up. An amount is a number, or `amount` with `per` to multiply it by how much of another resource the player holds.
- `gains` are received. An amount can also be a range such as `[1, 6]`, smaller number first, or have a `chance` from 0 to 1.
- `risk` is what can go wrong: a `chance`, and what you `lose`. For example `{ "chance": 0.2, "lose": { "health": 1 } }`.
- `choice` is the trade-off the player weighs. Leave it out if there is none.
- `feedback` is what the player sees, hears or feels straight away.
- `cards` lists ids of [mechanic cards](cards.md) this action uses.

## Loops

The order in which things repeat. A step is the id of an action or of another loop.

```json
{ "id": "one-turn", "name": "One turn", "scale": "moment", "steps": ["pick-recipe", "cook?", "serve"], "repeat": 10 }
```

- `scale` is `moment` (seconds to minutes), `session` (one sitting) or `long` (days to months).
- `steps` run in order. A step the player cannot afford ends the round. Add `?` to a step to skip it instead.
- `repeat` is how many times the loop goes round each time it starts. Default 1.
- `prompt` is what tells the player to start this loop now: a message, a time of day, a friend, a feeling. Write it for loops that are not a step of another loop. The forge reads only whether it is there. [Why it asks](theory.md#what-brings-people-back).

In the simulation, every loop that is not a step of another loop starts once per session: `moment` loops first, then `session`, then `long`. `scale` does not make a loop run less often. To slow a loop down, make its steps cost more. When a rule ends a session early, only the `long` loops still go on.

## Rules

Write rules the way you would read them aloud. `{id}` points at a resource or an action, so renaming something never leaves a rule behind.

```json
{ "id": "finish", "type": "win", "text": "You win when {fame} reaches 20.", "when": { "fame": 20 } }
```

- `text` is the rule itself.
- `type` is one of `setup`, `turn` (order of play), `limit` (what you may not do), `score`, `win`, `lose`, `end` or `care` (protects the player).
- `when` lets the simulation recognise the end. A number means "at least". For "at most", use `atMost`: `{ "health": { "atMost": 0 } }`.
- `ends` is `session` or `game`. Default `game`. When two endings come true at once, one that ends the game goes before one that ends the session. Otherwise the one written first counts.
- `from` is the card a rule came from.

## Drives

The eight ids are `meaning`, `accomplishment`, `creativity`, `ownership`, `social`, `scarcity`, `unpredictability` and `avoidance`. [What they mean](theory.md#why-people-play-the-core-drives).

```json
"drives": { "creativity": 8, "social": 5 }
```

Give a number only to the ones you are aiming for.

## Journey

Four phases: `discovery`, `onboarding`, `scaffolding` and `endgame`. Each can have a `goal` in your own words and `cards`.

```json
"journey": { "onboarding": { "goal": "Serve one happy customer within two minutes.", "cards": ["first-win"] } }
```

## Cards of your own

A card you write travels with the design, so the file works anywhere.

```json
"ownCards": [
  {
    "id": "house-special", "name": "House special",
    "drive": "ownership", "also": ["social"], "phases": ["scaffolding"],
    "what": "Each player makes one thing that everyone else can use.",
    "ruleType": "turn",
    "rule": "Once per game, name one card. Other players say your name for it when they use it."
  }
]
```

- `what` is the mechanic in one sentence.
- `drive` is the Core Drive it leans on most, and `also` lists others it touches.
- `phases` says when in the journey it works.
- `ruleType` is `setup`, `turn`, `limit`, `score` or `care`, and `rule` is a first version of the rule. A card does not know which design it will land in, so its rule cannot use `{id}`.
- `pressure` is `true` when it works by making people afraid to stop.

A card with the id of a built-in card replaces that card in this design.

## Accepting a check

```json
"accept": [{ "check": "silent-action", "on": "walk", "because": "The silence is the point." }]
```

- `check` is the id shown after the finding.
- `on` limits it to one id, such as that of an action or a person. Leave it out to accept the check everywhere.
- `because` is for whoever reads this next, including you.

Errors cannot be accepted. When an accepted check no longer applies, the forge tells you so you can delete the entry.

## People

The different people who play, each with their own scenario and, where you want it, their own rules. [How to use them](simulation.md#give-people-their-own-scenario).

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

- `scenario` is their situation in words: when, where and why they play. It is for readers, and the simulation does not use it.
- `player` is how they behave. It has the same fields as in a [test](#tests).
- `change` is what is different for them: a number, a goal, or the steps of a loop. It is written as in a test. It cannot add an action or a loop, so the design has to contain everything that anyone uses.
- `basis` says where the numbers come from. `guess` means you made them up, `asked` means people told you, and `measured` means they were counted from a playtest or play data. Without it they count as a guess.
- `because` is how you know: who you asked, or what was counted and when.

## Tests

What should happen when different people play. [How to use them](simulation.md).

```json
"tests": [
  {
    "id": "forgetful-keeper", "name": "Someone who forgets to listen one night in five",
    "player": { "skips": 0.2 },
    "expect": [{ "of": "all-lit", "share": [0.75, 1] }]
  }
]
```

- `as` is the id of someone in `people`. The test then plays as them. `player` and `change` in the test come on top, and win where both set the same thing.
- `player` describes who is playing. Leave it out for someone who follows the loops exactly.
  - `stopsAfter`: the number of actions after which their session ends. `long` loops still go on, as they do when a rule ends a session.
  - `skips`: the chance, from 0 to 1, that they skip a step marked `?`.
  - `avoids`: ids of actions they never do. A step without `?` then ends the round, as if they could not afford it. Add `?` if the rest can go on without it.
  - `pays`: how much real money they have to spend in total, for each kind of money. Without it, nobody pays.
- `change` tries the design with other numbers, for example `{ "ember.cap": 40 }`. The field starts with the id of a resource, action, loop or rule. `null` takes the field away.
- `sessions` is how many sessions to play. Default: `lasts`.
- `stuck` is the share of plays that may run out of things to do, from 0 to 1. Default 0.
- `expect` lists what should happen. `of` is an id, and every range is written as `[lowest, highest]`.
  - For an action, or a win, lose or end rule with a `when`: the `share` of plays in which it happens (0 to 1), the session by which it has `first` happened in half of all plays, and how often it happens `perSession`.
  - For a resource: the `amount` a typical player holds when the play is over. With `at`, it is the amount after that session, among plays still going.

## Nation

Where a nationwide design starts from and who it is for. [The conditions, the goals and how to use them](nation.md).

```json
"nation": {
  "place": "Halvora",
  "goals": ["societal-safety", "social-harmony"],
  "variables": {
    "utility-infrastructure": {
      "score": 3,
      "because": "One home in five has no reliable internet.",
      "so": "Everything works on paper. The website only repeats it."
    }
  },
  "precedent": {
    "what": "A yearly earthquake drill in another country.",
    "alike": "The same risk, and many languages side by side.",
    "differs": "Most homes there are online. Here the drill has to work on paper."
  },
  "groups": [{ "who": "People who work nights", "barrier": "They have one free evening in a week.", "test": "one-evening" }]
}
```

- `place` is the country, region or city.
- `goals` are what the country wants from this, most important first.
- `variables` are the starting conditions. `score` is a whole number from 1 to 10, `because` is how you know, and `so` is what the design does about it.
- `precedent` is something similar that was tried elsewhere: `what` was done, what was `alike`, what `differs`, and a `source`.
- `groups` are the different people it has to work for: `who` they are, the `barrier` that could keep them out, what the design does about it in `so`, and the id of a `test` that plays as someone like them.
