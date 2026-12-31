# Where the ideas come from

The forge combines several bodies of work. This page says which idea does which job, how strong the evidence is, and what we decided ourselves.

## Why people play: the Core Drives

The motivation half uses the [Octalysis Framework](https://yukaichou.com/) by Yu-kai Chou. He describes eight Core Drives and sorts them in two ways.

| Core Drive | Id in the file | Feel | Pull |
| --- | --- | --- | --- |
| 1. Epic Meaning & Calling | `meaning` | White Hat | – |
| 2. Development & Accomplishment | `accomplishment` | White Hat | Left Brain |
| 3. Empowerment of Creativity & Feedback | `creativity` | White Hat | Right Brain |
| 4. Ownership & Possession | `ownership` | in between | Left Brain |
| 5. Social Influence & Relatedness | `social` | in between | Right Brain |
| 6. Scarcity & Impatience | `scarcity` | Black Hat | Left Brain |
| 7. Unpredictability & Curiosity | `unpredictability` | Black Hat | Right Brain |
| 8. Loss & Avoidance | `avoidance` | Black Hat | – |

**White Hat** drives leave people feeling capable, and they rarely create urgency. **Black Hat** drives create urgency, and they wear people out when they are all there is. A design can need both. Chou's test for using Black Hat design fairly is whether people understand what it is for and have chosen to take part.

**Left Brain** drives lean on something you get. **Right Brain** drives lean on the activity itself. The names are symbolic and make no claim about the brain.

The player's journey has four phases: **Discovery** (why start), **Onboarding** (learning how it works), **Scaffolding** (the regular loop) and **Endgame** (why veterans stay). Chou has published different suggestions for which drives suit which phase, so the forge does not enforce any mapping.

## Designing for a whole country

This only concerns designs with a `nation` part. The 18 starting conditions, their scale from 1 to 10 and the eight goals come from the [Nationcraft Framework](https://yukaichou.com/nationcraft-framework/), also by Yu-kai Chou. The idea that citizens are different people with different motives comes from [his article on applying Octalysis to public policy](https://yukaichou.com/gamification-analysis/nationcraft-octalysis-nation-building-public-policy/). [How to use this part](nation.md).

His scale measures how easily a government can carry out change. It does not measure how good a country is, so the forge never adds scores up or compares countries. He also publishes analyses of real countries and a library of historical cases. They are not included here. The forge only takes over the step of looking for a precedent.

The bands from 1 to 3 and from 8 to 10 are his too, and several of our questions start from the policy advice on his page. What we added: the wording, the questions about the danger of a high score, the request for evidence, the voluntary rule every such design starts with, and the checks on people who say no and on standing that people can lose.

## How loops and economies work

| Idea | Used for | Source |
| --- | --- | --- |
| Mechanics, dynamics, aesthetics | The file holds the mechanics. The simulation shows some of the dynamics. The aesthetics need players. | Hunicke, LeBlanc and Zubek, [MDA](https://users.cs.northwestern.edu/~hunicke/MDA.pdf) (2004) |
| Loops and arcs | A loop should change what the next round starts with. Cook means what the player has learned. Our check looks at amounts. | Daniel Cook, [Loops and Arcs](https://lostgarden.com/2012/04/30/loops-and-arcs/) (2012) |
| Boosters | A booster is something the player earns that changes how the next round can be played. The nine [readings of real games](../examples/README.md#readings-of-real-games) are each built around one, and each has a test that takes it away. No check uses the idea. | Yu-kai Chou, [How to Build Game Loops, Part 1 of 4](https://yukaichou.com/gamification-analysis/game-loop-1-of-2/), and his article on [finding dead ends in a loop](https://yukaichou.com/gamification-analysis/mouse-to-horse-game-loop-design/). We read both. They are a designer's advice, with no study behind them that we know of. His two pages on game loops in World of Warcraft are videos with a short introduction, and we have read only the introductions. |
| Sources, drains, converters | Checks on amounts that pile up, dry up or run away | Ernest Adams and Joris Dormans, *Game Mechanics: Advanced Game Design* (2012). Sources, drains and converters appear earlier in Adams and Rollings, *Fundamentals of Game Design*. |
| Meaningful play | Every action needs a visible result. | Katie Salen and Eric Zimmerman, *Rules of Play* (2003) |
| Formal elements | Setup, limits, goals and endings | Tracy Fullerton, *Game Design Workshop* |
| Dark patterns | Warnings about buying progress and about selling relief from a limit | Zagal, Björk and Lewis, [Dark Patterns in the Design of Games](https://core.ac.uk/outputs/301007767) (2013) |

## What brings people back

Two models describe the moment a person acts and the cycle that makes them act again. The forge takes four parts from them and counts each one from the file and the simulated plays.

- **B.J. Fogg's Behavior Model** says that a behaviour happens when motivation, ability and a prompt are there at the same moment. When motivation is low the behaviour has to be easy, and without a prompt nothing happens however willing and able the person is. The model is in [A Behavior Model for Persuasive Design](https://doi.org/10.1145/1541948.1541999) (2009), which calls the prompt a trigger, and on [behaviormodel.org](https://behaviormodel.org/).
- **Nir Eyal's Hook Model**, from his book *Hooked: How to Build Habit-Forming Products* (2014), is a cycle of four steps: a trigger, an action, a variable reward, and an investment that makes the next round more likely. For the action he uses Fogg's model.

| Part | What the forge counts | Check |
| --- | --- | --- |
| Prompt (Fogg), trigger (Eyal) | Whether each loop that is not a step of another has a `prompt` | `no-prompt` |
| Ability (Fogg), action (Eyal) | The share of simulated sessions in which the first step of the loop happens | `prompt-without-ability` |
| Variable reward (Eyal) | The share of the actions carried out whose result is not known in advance | `fixed-results` |
| Investment (Eyal) | The first session a typical player ends holding more of something that lasts than they began with | `nothing-kept` |

A fifth check, `habit-unexamined`, asks whom the habit serves when all the parts are present and no care rule has been written. It starts from two questions Eyal puts to makers of such products: would you use it yourself, and does it improve the user's life.

All five are questions. Every report shows the four numbers under "Coming back". The code is in [src/habit.js](../src/habit.js).

Motivation, the third part of Fogg's model, is not counted here. The Core Drives describe what kind of motivation a design leans on, and nothing in a file says how strong it is at the moment a prompt arrives.

## The skills and the prompt book

The [five skills](../.claude/skills/) and the [prompt book](prompt-book.md) cover players, experiences, business, feedback and process. They add no checks. They use the ideas above, and a few more as ways to think of questions. We could not open any of the original texts below while writing, so each entry rests on an abstract or on other people's summaries, and none of them is linked for that reason.

| Idea | Used for | Source, and how well it is supported |
| --- | --- | --- |
| Four player types | Thinking of players the designer forgot | Richard Bartle, "Hearts, Clubs, Diamonds, Spades: Players Who Suit MUDs" (1996). It came from watching players of one kind of online game and is a designer's observation. |
| Motives as separate scales | Describing a person as a mix | Nick Yee, "Motivations for Play in Online Games" (2006). A survey of about 3,000 players of online role-playing games, which grouped ten motives into achievement, social and immersion. It covers one genre. |
| Competence, autonomy, relatedness | Questions about feedback, choice and other people | Ryan, Rigby and Przybylski, "The Motivational Pull of Video Games" (2006). Four studies. By the abstract, the three needs each predicted enjoyment and wanting to play again. |
| Mechanics, story, aesthetics, technology | Asking whether the parts of a game support one theme | Jesse Schell, *The Art of Game Design*. A designer's lens, with no study behind it that we know of. |
| Getting faster with practice | The note that a fixed challenge gets easier | Newell and Rosenbloom (1981) described the gain as a power law. Heathcote, Brown and Mewhort (2000) found that single learners fit an exponential curve better and that averaging produced the power law. Both agree that gains shrink with practice. Neither studied games. |

What we decided ourselves in the skills: how a player type is written as a test, the three sizes of win and their pairing with the three loop scales, the head-start comparison for feedback loops, the count of how often a piece of feedback is seen, the ledger of who gives and gets what, and the meaning of "everyone comes out ahead". Retention, lifetime value and the other business sums are definitions the trade uses, with many variants. They are arithmetic on numbers you supply, and the forge measures none of them.

## How strong is the evidence?

- **The Octalysis Framework is a practitioner's tool.** [Weber, Grönewald and Ludwig](https://ceur-ws.org/Vol-3147/paper8.pdf) (2022) reviewed the literature and observed a class of ten master's students. They found that the framework can help, especially when there is no time for extensive user research, and that its use is often simplified and can be overwhelming. They also wrote that it still needs empirical validation. A [2023 review of the literature](https://ideas.repec.org/a/pal/palcom/v10y2023i1d10.1057_s41599-023-02243-3.html) lists showing its effectiveness as an open challenge.
- **The Behavior Model and the Hook Model are practitioners' tools too.** We could not open the original pages while writing this, so what we say about both rests on the abstract of Fogg's paper and on other people's summaries of his site and of Eyal's book. A [scoping review by Duarte-Anselmi and colleagues](https://doi.org/10.1186/s12889-025-24525-y) (2025) found six health programmes built on Fogg's model. The authors call the model effective. A summary we read notes that none of the six followed people for long. For the Hook Model we found one peer-reviewed paper, [a case study by Lukyanchikova and colleagues](https://doi.org/10.3390/software2020014) (2023) that describes how Instagram and Uber use the four steps. Of both papers we have read the abstract and not the full text. We found no controlled study showing that the four steps together cause people to return.
- **Rewards can weaken interest, sometimes.** [Deci, Koestner and Ryan](https://pubmed.ncbi.nlm.nih.gov/10589297/) (1999) reviewed 128 studies and found that rewards given for doing, finishing or doing well at a task reduced people's own interest in it. Positive feedback did the opposite. [Cameron, Banko and Pierce](https://pmc.ncbi.nlm.nih.gov/articles/PMC2731358) (2001) dispute how general that is and found that rewards can help with dull tasks.
- **Nationcraft has not been evaluated by others, as far as we could find.** Everything we know about it comes from Yu-kai Chou's own pages. For the six conditions about culture he draws on GLOBE, Schwartz, the World Values Survey and Geert Hofstede. Hofstede's work is disputed: see [McSweeney](https://doi.org/10.1177/0018726702551004) (2002), of which we have read a summary and not the full paper. Treat a score as an assumption to check.
- **"Dark pattern" is a contested term.** [Deterding, Stenros and Montola](https://eprints.whiterose.ac.uk/156460/1/DiGRA_2020_paper_189.pdf) (2020) criticise it for calling designs dark in themselves when so much depends on context. Our checks on money are warnings. If your context is different, accept one and write down why.
- **Loot boxes and gambling problems go together, and nobody has shown which causes which.** [Garea and colleagues](https://ideas.repec.org/a/taf/intgms/v21y2021i3p460-479.html) (2021) combined earlier studies and found a small to moderate link.

## What we decided ourselves

- **The drive levels.** The forge counts what is written in a design, with a fixed number of points for each kind of evidence. The table is at the top of [src/drives.js](../src/drives.js). This is not Chou's scoring method, and the levels show emphasis only.
- **Which drive a mechanic card belongs to.** Most mechanics touch several.
- **Every threshold**, such as when a design counts as pressure-heavy.
- **How the parts of a habit are measured.** Neither Fogg nor Eyal gives a formula. The four measures, the 80% of sessions and the three sessions are ours. A written `prompt` only counts as present, because the forge cannot judge whether it would work.
- **The simulated players.** They make no clever decisions. Unless a [test](simulation.md) says otherwise, a player follows the loops exactly and never spends real money. They are good at finding dead ends and poor at predicting skilled play.

## What this cannot tell you

- Whether the game is fun.
- Whether anyone comes back. The simulated player turns up for every session. The numbers under "Coming back" describe what waits for a player who returns, and not how many will.
- Whether a rule is legal. Rules on paid random items, on children and on refunds differ by country and by app store, and they change. Check yours.
- Whether tactical, spatial or social play works. The format covers amounts and repetition. A game like chess lives almost entirely outside it.
