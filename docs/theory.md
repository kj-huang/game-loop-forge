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
| Sources, drains, converters | Checks on amounts that pile up, dry up or run away | Ernest Adams and Joris Dormans, *Game Mechanics: Advanced Game Design* (2012). Sources, drains and converters appear earlier in Adams and Rollings, *Fundamentals of Game Design*. |
| Meaningful play | Every action needs a visible result. | Katie Salen and Eric Zimmerman, *Rules of Play* (2003) |
| Formal elements | Setup, limits, goals and endings | Tracy Fullerton, *Game Design Workshop* |
| Dark patterns | Warnings about buying progress and about selling relief from a limit | Zagal, Björk and Lewis, [Dark Patterns in the Design of Games](https://core.ac.uk/outputs/301007767) (2013) |

## How strong is the evidence?

- **The Octalysis Framework is a practitioner's tool.** [Weber, Grönewald and Ludwig](https://ceur-ws.org/Vol-3147/paper8.pdf) (2022) reviewed the literature and observed a class of ten master's students. They found that the framework can help, especially when there is no time for extensive user research, and that its use is often simplified and can be overwhelming. They also wrote that it still needs empirical validation. A [2023 review of the literature](https://ideas.repec.org/a/pal/palcom/v10y2023i1d10.1057_s41599-023-02243-3.html) lists showing its effectiveness as an open challenge.
- **Rewards can weaken interest, sometimes.** [Deci, Koestner and Ryan](https://pubmed.ncbi.nlm.nih.gov/10589297/) (1999) reviewed 128 studies and found that rewards given for doing, finishing or doing well at a task reduced people's own interest in it. Positive feedback did the opposite. [Cameron, Banko and Pierce](https://pmc.ncbi.nlm.nih.gov/articles/PMC2731358) (2001) dispute how general that is and found that rewards can help with dull tasks.
- **Nationcraft has not been evaluated by others, as far as we could find.** Everything we know about it comes from Yu-kai Chou's own pages. For the six conditions about culture he draws on GLOBE, Schwartz, the World Values Survey and Geert Hofstede. Hofstede's work is disputed: see [McSweeney](https://doi.org/10.1177/0018726702551004) (2002), of which we have read a summary and not the full paper. Treat a score as an assumption to check.
- **"Dark pattern" is a contested term.** [Deterding, Stenros and Montola](https://eprints.whiterose.ac.uk/156460/1/DiGRA_2020_paper_189.pdf) (2020) criticise it for calling designs dark in themselves when so much depends on context. Our checks on money are warnings. If your context is different, accept one and write down why.
- **Loot boxes and gambling problems go together, and nobody has shown which causes which.** [Garea and colleagues](https://ideas.repec.org/a/taf/intgms/v21y2021i3p460-479.html) (2021) combined earlier studies and found a small to moderate link.

## What we decided ourselves

- **The drive levels.** The forge counts what is written in a design, with a fixed number of points for each kind of evidence. The table is at the top of [src/drives.js](../src/drives.js). This is not Chou's scoring method, and the levels show emphasis only.
- **Which drive a mechanic card belongs to.** Most mechanics touch several.
- **Every threshold**, such as when a design counts as pressure-heavy.
- **The simulated players.** They make no clever decisions. Unless a [test](simulation.md) says otherwise, a player follows the loops exactly and never spends real money. They are good at finding dead ends and poor at predicting skilled play.

## What this cannot tell you

- Whether the game is fun.
- Whether a rule is legal. Rules on paid random items, on children and on refunds differ by country and by app store, and they change. Check yours.
- Whether tactical, spatial or social play works. The format covers amounts and repetition. A game like chess lives almost entirely outside it.
