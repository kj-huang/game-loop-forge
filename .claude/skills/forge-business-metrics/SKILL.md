---
name: forge-business-metrics
description: Work out who gives and gets what in a Game Loop Forge design, so that players, makers and the community all come out ahead. Use when someone asks about business models, monetisation, retention, lifetime value, pricing or whether a design is fair to players.
---

# Business metrics: everyone should come out ahead

A design is a deal between several parties. This skill writes the deal down as a ledger with numbers, takes what it can from the simulation, marks the rest as assumptions, and looks for any party who ends below zero.

## Ground rules

- Read `CONTRIBUTING.md`, `NOTICE.md` and `docs/theory.md` before changing a check or the data.
- Never give a design a fun score. A revenue figure is not a quality score either.
- Every number is either **measured** by the forge, **chosen** by the designer, or **assumed**. Say which, in every table.
- Do not loosen a test to make it pass. Ask the designer first.
- The forge cannot say whether a rule is legal. Rules on paid random items, children and refunds differ by country and store.

## The ledger

Make one row per party. Start with these four and add any the design has, such as sponsors, teachers or a city.

| Party | Gives | Gets | A number that must not go wrong |
| --- | --- | --- | --- |
| A player who never pays | Time and attention | Play, progress, an ending | Share of plays that reach the main goal |
| A player who pays | Time and money | The same, and what was bought | Total spent, and how far ahead it puts them |
| The maker | Building and running costs | Income | Income per player minus the cost of finding that player |
| The community | Help, content, invitations | Thanks, standing, a better game | Whether a contribution leads to anything the contributor can see |

## What the forge can measure

| Question | How |
| --- | --- |
| Can someone who never pays finish? | A test with no `pays`, and `expect` on the win rule's `share` |
| How far ahead does money put a player? | A second test with `"player": { "pays": <amount> }`. Divide the two `first` sessions for the same goal. |
| How much does a paying player spend? | The money they were given minus the `amount` left at the end |
| How much time does it ask? | Actions per session from `forge play`, times the seconds one action takes, times `lasts`. The seconds are an assumption. |
| Does it sell something risky? | `paid-chance`, `paid-progress`, `paid-relief`, `no-spending-limit`, `punishes-absence`, `no-stopping-point` |

Ask the designer how far apart a paying and a non-paying player may be, and write the answer as a test.

## What has to be assumed

The simulated player turns up for every session and never tires, so the forge knows nothing about how many people stay. These are sums to do with the designer, with their numbers:

- **Retention on day n** = players active on day n ÷ players who started.
- **Average days played** ≈ the sum of retention over every day, counting day 0 as 1.
- **Income per player per day** = income that day ÷ players active that day.
- **Lifetime value** ≈ income per player per day × average days played.
- **Share who pay** = players who ever paid ÷ all players.
- **The maker comes out ahead** when lifetime value is larger than the cost of finding one player plus the cost of serving them.

These are definitions and arithmetic that the trade uses, with many variants. They predict nothing by themselves. Take retention from real play data when there is some. Until then, run the sums with a low, a middle and a high guess and show all three.

## Steps

1. Fill in the ledger with the designer. Every "gives" and "gets" needs a unit: minutes, sessions, an amount of a resource, money.
2. Write the two players as tests, run them, and fill in the measured cells.
3. Do the sums above with the designer's assumptions, three ways.
4. **Look for the loser.** For each party, is the number in the last column acceptable in the worst of the three cases? If the maker only comes out ahead when a non-paying player cannot finish, say so plainly.
5. Read every `care` finding and either fix it or accept it with a reason in `accept`.
6. If `players.minors` is true, go through the list again as the parent of a player.

## What "everyone wins" means here

This is this project's own rule, and you may set it differently:

- A player who never pays can reach the main goal.
- A player who pays knows the most they can spend, because a rule says it.
- Nothing is sold to remove a limit the design itself put there, unless the designer accepted that with a reason.
- A contribution to the community comes back to the person who made it in a way they can see.
- The maker's sums work in the middle case without breaking any of the above.

## What this cannot tell you

- How many people will come, stay or pay.
- Whether a price is right.
- Whether the business is legal where you sell.

Background on the evidence, including what is known about rewards and about loot boxes, is in [docs/theory.md](../../../docs/theory.md#how-strong-is-the-evidence).
