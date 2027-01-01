// Every check the tool can run.
//
//   error     the design contradicts itself, so nothing after it can be trusted
//   warning   something in the structure will probably not work as written
//   question  theory has something to ask here, and "yes, on purpose" is a fine answer
//
// run(context) returns a list of { on, message }. `on` is the id the finding is
// about, or null for the whole design. Context: { design, model, play, reading, habit }.

import { ABLE_ENOUGH, KEPT_BY } from './habit.js';
import { isEnding, isRandomGain, mentions } from './model.js';
import { PITCH_TO_WRITE, PLACE_TO_WRITE, cardsById, cardsFor, conditionsOf, drives, drivesById, phases } from './data.js';

const list = (items) => new Intl.ListFormat('en', { type: 'conjunction' }).format(items);
const names = (things) => list(things.map((thing) => `"${thing.name}"`));
const percent = (share) => `${Math.round(share * 100)}%`;
const round = (n) => Math.round(n * 10) / 10;
const about = (applies, message) => (applies ? [{ on: null, message }] : []);
const simulated = ({ design, play }) => `the simulated plays over ${play.sessions} session${play.sessions === 1 ? '' : 's'}${design.resources.some((r) => r.kind === 'money') ? ', by players who never pay' : ''}`;

const usedBy = ({ design, model }, id) => design.actions.filter((action) => model.uses(action).has(id));
const givenBy = ({ design, model }, id) => design.actions.filter((action) => model.gives(action).has(id));
const careRules = (design) => design.rules.filter((rule) => rule.type === 'care');
const isPaid = (action, model) => Object.keys(action.costs ?? {}).some((id) => model.resources.get(id).kind === 'money');
/** Something only money can buy, such as a costume, is not earned. */
const isEarned = (c, id) => givenBy(c, id).some((action) => !isPaid(action, c.model));
const placeOf = (design) => (design.nation.place === PLACE_TO_WRITE ? 'this country' : design.nation.place);

/** Everything real money can turn into or multiply, each with the chain of names that leads there. */
function boughtWithMoney({ design, model }) {
  const chains = new Map(design.resources.filter((r) => r.kind === 'money').map((r) => [r.id, [r.name]]));
  const queue = [...chains.keys()];
  while (queue.length) {
    const from = queue.shift();
    for (const action of design.actions) {
      const paysWithIt = Object.hasOwn(action.costs ?? {}, from);
      for (const id of model.gives(action)) {
        if (chains.has(id) || !(paysWithIt || action.gains[id].per === from)) continue;
        chains.set(id, [...chains.get(from), model.resources.get(id).name]);
        queue.push(id);
      }
    }
  }
  return chains;
}

/** Actions that can happen at least once, given the starting amounts and enough patience. */
function possibleActions({ design, model }) {
  const most = new Map(design.resources.map((r) => [r.id, r.kind === 'money' ? Infinity : Math.min(r.start ?? 0, r.cap ?? Infinity)]));
  const start = new Map(most);
  const possible = new Set();
  const enough = (action) =>
    Object.entries(action.needs ?? {}).every(([id, amount]) => most.get(id) >= amount)
    && Object.entries(action.costs ?? {}).every(([id, cost]) =>
      most.get(id) >= (typeof cost === 'number' ? cost : cost.amount * Math.min(start.get(cost.per), 1)));
  for (let changed = true; changed;) {
    changed = false;
    for (const action of design.actions) {
      if (possible.has(action.id) || !enough(action)) continue;
      possible.add(action.id);
      changed = true;
      for (const id of model.gives(action)) most.set(id, model.resources.get(id).cap ?? Infinity);
    }
  }
  return possible;
}

const scaleNames = { moment: 'moment-to-moment', session: 'session', long: 'long-term' };
const vague = /\b(usually|sometimes|normally|generally|reasonabl[ey]|appropriate(ly)?|etc|and so on|if necessary|as needed)\b|通常|有時候|有時會|一般來說|適當|視情況|必要時/i;

export const checks = [
  // Loops
  {
    id: 'impossible-action', level: 'error', group: 'loops',
    title: 'An action can never happen',
    why: 'From the starting amounts, no order of play ever gives the player what this action asks for.',
    fix: 'Give the player a starting amount, add an action that provides what is missing, or raise a cap that is too low.',
    basis: 'Follows from the numbers in the file.',
    run: (c) => {
      const possible = possibleActions(c);
      return c.design.actions.filter((action) => !possible.has(action.id)).map((action) => ({
        on: action.id, message: `"${action.name}" can never happen. The player has no way to get what it needs.`,
      }));
    },
  },
  {
    id: 'open-loop', level: 'warning', group: 'loops',
    title: 'A loop does not feed itself',
    why: 'In a loop, what you gain changes the next time round. Without that the player is repeating a chore, or following a story that is used up once seen.',
    fix: 'Let something this loop produces make its own actions cheaper, stronger or newly possible.',
    basis: 'This project\'s reading of Daniel Cook, "Loops and Arcs" (2012). His loop closes when the player understands more. This check can only see amounts.',
    run: ({ design, model }) => design.loops
      .filter((loop) => {
        const inside = model.actionsIn(loop);
        return !inside.some((a) => inside.some((b) => model.reaches(a.id, b.id)));
      })
      .map((loop) => ({ on: loop.id, message: `Nothing gained in "${loop.name}" ever changes the next round of it.` })),
  },
  {
    id: 'loose-action', level: 'warning', group: 'loops',
    title: 'An action belongs to no loop',
    why: 'If no loop contains it, the design does not say when the player would do it.',
    fix: 'Add it as a step in a loop, or delete it.',
    basis: 'Follows from the structure of the file.',
    run: ({ design, model }) => {
      const inLoops = new Set(design.loops.flatMap((loop) => model.actionsIn(loop)));
      return design.actions.filter((action) => !inLoops.has(action)).map((action) => ({
        on: action.id, message: `"${action.name}" is not a step in any loop.`,
      }));
    },
  },
  {
    id: 'island-loop', level: 'warning', group: 'loops',
    title: 'A loop is cut off from the others',
    why: 'Loops hold a game together by feeding each other. A loop that shares nothing with the rest is a separate game.',
    fix: 'Make this loop use or produce something another loop cares about.',
    basis: 'This project\'s reading of nested core and meta loops.',
    run: ({ design, model }) => {
      if (model.topLoops.length < 2) return [];
      const touches = (loop) => new Set(model.actionsIn(loop).flatMap((action) => [...model.uses(action), ...model.gives(action)]));
      return model.topLoops
        .filter((loop) => {
          const mine = touches(loop);
          return !model.topLoops.some((other) => other !== loop
            && ([...touches(other)].some((id) => mine.has(id)) || model.actionsIn(other).some((action) => model.actionsIn(loop).includes(action))));
        })
        .map((loop) => ({ on: loop.id, message: `"${loop.name}" shares no resource with any other loop.` }));
    },
  },
  {
    id: 'no-decision', level: 'warning', group: 'loops',
    title: 'A loop asks for no decision',
    why: 'Without a trade-off there is one right way to play, and the player soon runs it on autopilot.',
    fix: 'Pick one step and write its "choice": two options that are both tempting, where taking one costs you the other.',
    basis: 'The idea that games are a series of interesting decisions, usually credited to Sid Meier.',
    run: ({ design, model }) => design.loops
      .filter((loop) => model.actionsIn(loop).length && !model.actionsIn(loop).some((action) => action.choice))
      .map((loop) => ({ on: loop.id, message: `No step in "${loop.name}" gives the player a trade-off.` })),
  },
  {
    id: 'silent-action', level: 'warning', group: 'loops',
    title: 'An action gives no feedback',
    why: 'If the player cannot tell what their action did, they cannot learn from it or enjoy it.',
    fix: 'Write what the player sees, hears or feels in the first second after acting.',
    basis: 'Katie Salen and Eric Zimmerman, "Rules of Play" (2003), on meaningful play.',
    run: ({ design }) => design.actions.filter((action) => !action.feedback).map((action) => ({
      on: action.id, message: `The design does not say how the player can tell that "${action.name}" worked.`,
    })),
  },
  {
    id: 'missing-scale', level: 'question', group: 'loops',
    title: 'A time scale has no loop',
    why: 'Many games work at three scales at once: moment to moment, one sitting, and over weeks. Many good small games do not.',
    fix: 'Describe what repeats at this scale, or accept this check and say why the game does without it.',
    basis: 'Common practice in talks on core and meta loops.',
    run: ({ design }) => {
      const missing = Object.keys(scaleNames).filter((scale) => !design.loops.some((loop) => loop.scale === scale));
      return about(missing.length, `There is no ${list(missing.map((scale) => scaleNames[scale]))} loop. Does this game need one?`);
    },
  },

  // Economy
  {
    id: 'no-sink', level: 'warning', group: 'economy',
    title: 'Something is earned and never used',
    why: 'A currency with nothing to spend it on stops meaning anything.',
    fix: 'Add something worth buying with it, or change its kind to "progress" if it is meant to pile up.',
    basis: 'Ernest Adams and Joris Dormans, "Game Mechanics: Advanced Game Design" (2012), on sources and drains.',
    run: (c) => c.design.resources
      .filter((r) => r.kind === 'spend' && isEarned(c, r.id) && !usedBy(c, r.id).length)
      .map((r) => ({ on: r.id, message: `Players earn ${r.name} and can never use it.` })),
  },
  {
    id: 'idle-resource', level: 'question', group: 'economy',
    title: 'Nothing depends on a resource',
    why: 'If no action, ending or rule looks at it, tracking it is work with no effect on play.',
    fix: 'Let it unlock, limit or decide something, or remove it.',
    basis: 'Tracy Fullerton, "Game Design Workshop", on resources needing use and scarcity.',
    run: (c) => {
      const inRules = new Set(c.design.rules.flatMap((rule) => [...mentions(rule.text), ...Object.keys(rule.when ?? {})]));
      return c.design.resources
        .filter((r) => !(r.kind === 'spend' && isEarned(c, r.id)) && !usedBy(c, r.id).length && !inRules.has(r.id))
        .map((r) => ({ on: r.id, message: `What changes when the player has more ${r.name}?` }));
    },
  },
  {
    id: 'finite-supply', level: 'question', group: 'economy',
    title: 'A resource only runs down',
    why: 'Once it is gone, everything that costs it stops. That is right for a clock or a deck, and a dead end for most other things.',
    fix: 'Add a way to earn it, set "resets" to true, or accept this check if running out is the point.',
    basis: 'Ernest Adams and Joris Dormans, "Game Mechanics: Advanced Game Design" (2012), on drains without sources.',
    run: (c) => c.design.resources
      .filter((r) => r.kind !== 'money' && !r.resets && r.start > 0 && !givenBy(c, r.id).length
        && c.design.actions.some((action) => Object.hasOwn(action.costs ?? {}, r.id))
        && !c.design.rules.some((rule) => isEnding(rule) && rule.when?.[r.id]?.atMost !== undefined))
      .map((r) => ({ on: r.id, message: `${r.name} is spent and never comes back. Is running out meant to end things?` })),
  },
  {
    id: 'pile-up', level: 'warning', group: 'economy',
    title: 'A currency piles up',
    why: 'When players earn far more than they can spend, rewards stop feeling like rewards.',
    fix: 'Earn less of it, raise prices as the player grows, or add something new to spend it on.',
    basis: 'Simulated from your numbers. Source and drain balance as in Adams and Dormans (2012).',
    run: ({ design, play }) => design.resources
      .filter((r) => r.kind === 'spend' && !r.resets && play.flow[r.id].spent > 0 && play.flow[r.id].spent < play.flow[r.id].earned / 2)
      .map((r) => {
        const { earned, spent } = play.flow[r.id];
        return { on: r.id, message: `The design hands out about ${round(earned)} ${r.name} per session, and players spend or lose ${round(spent)}.` };
      }),
  },
  {
    id: 'snowball', level: 'warning', group: 'economy',
    title: 'Growth keeps speeding up',
    why: 'Having more makes you earn more, with nothing pushing back. The numbers soon stop meaning anything, and whoever is ahead stays ahead.',
    fix: 'Make costs grow with size, add upkeep or a cap, or accept this check if explosive growth is the fun.',
    basis: 'Marc LeBlanc\'s work on positive and negative feedback, as used in the MDA paper by Hunicke, LeBlanc and Zubek (2004).',
    run: ({ design, play }) => design.resources
      .filter((r) => !r.resets && r.kind !== 'money' && play.resources[r.id].length >= 12)
      .filter((r) => {
        const held = play.resources[r.id].map((point) => point.mid);
        const at = (share) => held[Math.round((held.length - 1) * share)];
        const early = at(1 / 3) - at(0);
        const middle = at(2 / 3) - at(1 / 3);
        const late = at(1) - at(2 / 3);
        return early > 0 && middle > 2 * early && late > 2 * middle;
      })
      .map((r) => {
        const held = play.resources[r.id];
        return { on: r.id, message: `${r.name} grows faster and faster, and stands at about ${Math.round(held.at(-1).mid).toLocaleString('en')} after ${held.length} sessions.` };
      }),
  },
  {
    id: 'out-of-reach', level: 'warning', group: 'economy',
    title: 'An action almost never happens',
    why: 'Following the loops as written, players practically never get to do this.',
    fix: 'Lower what it costs, speed up what pays for it, or put its loop earlier.',
    basis: 'Simulated from your numbers.',
    run: (c) => {
      const possible = possibleActions(c);
      const inLoops = new Set(c.design.loops.flatMap((loop) => c.model.actionsIn(loop)));
      return c.design.actions
        .filter((action) => possible.has(action.id) && inLoops.has(action) && !isPaid(action, c.model) && c.play.actions[action.id].reached < 0.1)
        .map((action) => ({
          on: action.id,
          message: `"${action.name}" happened in ${percent(c.play.actions[action.id].reached)} of ${simulated(c)}.`,
        }));
    },
  },
  {
    id: 'stuck', level: 'warning', group: 'economy',
    title: 'The player can get stuck',
    why: 'The player runs out of things they can afford to do, and the game has not ended.',
    fix: 'Add one action that is always free and always gives a little, or a rule that ends the game here.',
    basis: 'Simulated from your numbers. The remedy is the weak, steady source described by Adams and Dormans (2012).',
    run: ({ play }) => about(play.stuck?.share >= 0.05,
      `In ${percent(play.stuck?.share)} of the simulated plays there was nothing left to do from about session ${play.stuck?.session}.`),
  },
  {
    id: 'endless-session', level: 'question', group: 'economy',
    title: 'A session has no natural limit',
    why: 'The loops allow so many actions in one session that the simulation had to cut it short.',
    fix: 'Lower "repeat" or give the session something that runs out.',
    basis: 'Simulated from your numbers.',
    run: ({ play }) => about(play.cutShort, 'Is one session really meant to hold thousands of actions?'),
  },

  // Rules
  {
    id: 'no-goal', level: 'warning', group: 'rules',
    title: 'Nothing says how it ends or who did well',
    why: 'Players need to know what they are trying to do, and when it is over.',
    fix: 'Add a win, lose, end or score rule. For a toy or sandbox, accept this check and say how players set their own goals.',
    basis: 'Tracy Fullerton, "Game Design Workshop", on objectives and outcomes.',
    run: ({ design }) => about(design.kind === 'game' && !design.rules.some((rule) => ['win', 'lose', 'end', 'score'].includes(rule.type)),
      'There is no win, lose, end or score rule.'),
  },
  {
    id: 'goal-out-of-reach', level: 'warning', group: 'rules',
    title: 'An ending is almost never reached',
    why: 'Players who do what the loops say do not get there.',
    fix: 'Bring the target closer, or add a loop that moves the player towards it.',
    basis: 'Simulated from your numbers.',
    run: ({ design, play }) => design.rules
      .filter((rule) => rule.when && ['win', 'end'].includes(rule.type) && (play.endings[rule.id]?.share ?? 0) < 0.1)
      // With two ways to win, or a clock behind a win, the one that comes first hides the other. That is normal.
      .filter((rule) => !design.rules.some((other) => other !== rule && (other.ends ?? 'game') === 'game'
        && (other.type === 'win' || rule.type === 'end') && (play.endings[other.id]?.share ?? 0) > 0.9))
      .map((rule) => ({
        on: rule.id,
        message: `The ${rule.type} rule "${rule.id}" came true in ${percent(play.endings[rule.id]?.share ?? 0)} of ${simulated({ design, play })}.`,
      })),
  },
  {
    id: 'no-setup', level: 'question', group: 'rules',
    title: 'Nothing says how play begins',
    why: 'The first minute is the one every player sees.',
    fix: 'Add a setup rule: what the player starts with and what they see first.',
    basis: 'Tracy Fullerton, "Game Design Workshop", on procedures.',
    run: ({ design }) => about(!design.rules.some((rule) => rule.type === 'setup'), 'What does a new player have, and see, at the very start?'),
  },
  {
    id: 'stock-wording', level: 'question', group: 'rules',
    title: 'This is still the starter\'s wording',
    why: 'A generated design is a scaffold. It becomes your game when the words describe your game.',
    fix: 'Rewrite it with your own names, numbers and conditions.',
    basis: 'This project\'s own rule.',
    run: ({ design }) => [
      ...about(design.pitch === PITCH_TO_WRITE, 'Who is the player, what do they do, and why do they care?'),
      ...about(design.nation?.place === PLACE_TO_WRITE, 'Which country, region or city is this for?'),
      ...design.rules.filter((rule) => rule.from && rule.text === cardsById.get(rule.from)?.rule).map((rule) => ({
        on: rule.id, message: `How exactly does "${cardsById.get(rule.from).name}" work in your game? Its rule is "${rule.id}".`,
      })),
    ],
  },
  {
    id: 'vague-rule', level: 'question', group: 'rules',
    title: 'A rule leaves room to argue',
    why: 'Two players should read a rule and do the same thing.',
    fix: 'Replace the loose word with a number, a condition or a decision.',
    basis: 'Katie Salen and Eric Zimmerman, "Rules of Play" (2003): rules are explicit and unambiguous.',
    run: ({ design }) => design.rules.filter((rule) => vague.test(rule.text)).map((rule) => ({
      on: rule.id, message: `What exactly does "${rule.text.match(vague)[0]}" mean in the rule "${rule.id}"?`,
    })),
  },

  // Motivation
  {
    id: 'empty-phase', level: 'question', group: 'motivation',
    title: 'A phase of the journey is empty',
    why: 'People try something, learn it, play it and master it for different reasons.',
    fix: 'Pick one card for the phase, or say in its "goal" what carries the player through.',
    basis: 'The four phases of the Octalysis Framework, Yu-kai Chou.',
    run: ({ design }) => {
      const empty = phases.filter(({ id }) => !design.journey?.[id]?.cards?.length && !design.journey?.[id]?.goal);
      return empty.map((phase) => ({ on: phase.id, message: `${phase.name}: ${phase.ask}` }));
    },
  },
  {
    id: 'aim-missed', level: 'question', group: 'motivation',
    title: 'The design does not deliver a drive you aimed for',
    why: 'You said this drive matters. Little in the actions or phases would make a player feel it.',
    fix: 'Add a card for this drive to an action the player repeats, or lower the aim.',
    basis: 'Core Drives from the Octalysis Framework, Yu-kai Chou. The comparison is this project\'s own.',
    run: ({ design, reading }) => drives
      .filter(({ id }) => (design.drives?.[id] ?? 0) >= 5 && reading.levels[id] < design.drives[id] / 2)
      .map((drive) => ({ on: drive.id, message: `You aim for ${design.drives[drive.id]} on ${drive.name} and the design shows ${reading.levels[drive.id]}. ${drive.ask}` })),
  },
  {
    id: 'one-note', level: 'question', group: 'motivation',
    title: 'One drive carries almost everything',
    why: 'When that one reason to play wears off, nothing else holds the player.',
    fix: 'Strengthen a second drive in the loop that repeats most.',
    basis: 'This project\'s own rule of thumb, using the Core Drives.',
    run: ({ reading }) => {
      if (reading.total < 10) return [];
      const top = drives.map(({ id }) => ({ id, points: reading.signals.filter((s) => s.drive === id).reduce((sum, s) => sum + s.points, 0) }))
        .sort((a, b) => b.points - a.points)[0];
      const drive = drivesById.get(top.id);
      return top.points > reading.total / 2 ? [{ on: drive.id, message: `More than half of the pull comes from ${drive.name}. What keeps a player who does not care about that?` }] : [];
    },
  },
  {
    id: 'pressure-heavy', level: 'question', group: 'motivation',
    title: 'Most of the pull is pressure',
    why: 'Scarcity, unpredictability and loss get people to act now. On their own they leave people tired and resentful.',
    fix: 'After each moment of pressure, give the player something that shows mastery, choice or meaning.',
    basis: 'White Hat and Black Hat design in the Octalysis Framework, Yu-kai Chou. The threshold is this project\'s own.',
    run: ({ reading }) => about(reading.total >= 10 && reading.hats.black > reading.total / 2,
      `${percent(reading.hats.black / reading.total)} of the pull is scarcity, surprise or loss (Black Hat). How does the player feel an hour after stopping?`),
  },
  {
    id: 'no-urgency', level: 'question', group: 'motivation',
    title: 'Nothing asks the player to act now',
    why: 'A design with no scarcity, surprise or risk feels good and is easy to put off.',
    fix: 'Add one light touch: limited moves, an unknown result or a threat that can be seen coming. Calm games can accept this check.',
    basis: 'White Hat and Black Hat design in the Octalysis Framework, Yu-kai Chou.',
    run: ({ reading }) => about(reading.total >= 10 && reading.hats.black === 0, 'Why would the player do this today, when tomorrow is just as good?'),
  },
  {
    id: 'reward-heavy', level: 'question', group: 'motivation',
    title: 'Most of the pull is what players get',
    why: 'Points and possessions bring people in. If the activity is not enjoyable in itself, they leave when the rewards stop, and rewards can crowd out interest that was already there.',
    fix: 'Add room for creativity, company or curiosity to the step the player repeats most.',
    basis: 'Left Brain and Right Brain drives in the Octalysis Framework, Yu-kai Chou; Deci, Koestner and Ryan (1999) on rewards and intrinsic motivation. The threshold is this project\'s own.',
    run: ({ reading }) => {
      const { left, right } = reading.sides;
      return about(left + right >= 10 && left > 2 * right, 'Would anyone still do this if it paid nothing?');
    },
  },

  // Coming back. The four parts of the cycle are measured in src/habit.js.
  {
    id: 'no-prompt', level: 'question', group: 'habit',
    title: 'Nothing tells the player to start a loop',
    why: 'A player who wants to play and is able to still needs something that says "now". Without it the loop waits for them to remember.',
    fix: 'Write the loop\'s "prompt": a message, a time of day, a friend, a feeling, or the last thing the previous session showed.',
    basis: 'B.J. Fogg, "A Behavior Model for Persuasive Design" (2009): a behaviour needs motivation, ability and a prompt at the same moment. Nir Eyal\'s Hook Model begins with the same step and calls it a trigger. The field and the question are this project\'s own.',
    run: ({ habit }) => habit.loops.filter((loop) => !loop.prompt)
      .map((loop) => ({ on: loop.id, message: `What tells the player that now is the time for "${loop.name}"?` })),
  },
  {
    id: 'prompt-without-ability', level: 'question', group: 'habit',
    title: 'A sitting often begins with a step the player cannot take',
    why: 'Being called to do something you cannot do is annoying, and it teaches people to ignore the next call.',
    fix: 'Make the first step free or cheaper, let what pays for it come back between sessions, or move the prompt to the moment the player can afford it.',
    basis: `Simulated from your numbers. The idea is ability in B.J. Fogg's Behavior Model (2009): a prompt only works when the behaviour is easy enough at that moment. The threshold of ${percent(ABLE_ENOUGH)} is this project's own.`,
    run: (c) => c.habit.loops.filter((loop) => loop.scale !== 'long' && loop.able < ABLE_ENOUGH)
      .map((loop) => ({
        on: loop.id,
        message: `"${loop.name}" starts with "${c.model.actions.get(loop.opener).name}", which happened in ${percent(loop.able)} of the sessions in ${simulated(c)}. What does the player do in the others?`,
      })),
  },
  {
    id: 'fixed-results', level: 'question', group: 'habit',
    title: 'Every result is known in advance',
    why: 'When each round pays exactly what the last one did, there is nothing left to find out, and the reward fades into a wage.',
    fix: 'Give one repeated action a range or a chance, or use a card that hides something. A game of pure skill can accept this check.',
    basis: 'The variable reward in Nir Eyal\'s Hook Model ("Hooked", 2014), which builds on B.F. Skinner\'s work on reinforcement schedules. This is a practitioner\'s model. The measure is this project\'s own.',
    run: ({ habit, reading }) => about(habit.uncertain === 0 && reading.levels.unpredictability === 0,
      'No action in the simulated plays had an uncertain result, and no card adds surprise. What does the player not know before they act?'),
  },
  {
    id: 'nothing-kept', level: 'question', group: 'habit',
    title: 'The player leaves little behind',
    why: 'What a player has built, collected or learned is a reason to return. With nothing kept, session five starts exactly where session one did.',
    fix: 'Let an early action add to something that lasts and that later actions use. A game meant to start fresh every time can accept this check.',
    basis: `Simulated from your numbers. The idea is investment in Nir Eyal's Hook Model ("Hooked", 2014). The threshold of ${KEPT_BY} sessions is this project's own.`,
    run: ({ habit, play }) => about(play.sessions > 1 && (habit.keptFrom ?? Infinity) > KEPT_BY,
      `A typical player ${habit.keptFrom ? `holds nothing lasting before the end of session ${habit.keptFrom}` : 'never ends a session with more that lasts than they began with'}. What would they miss if they did not come back?`),
  },
  {
    id: 'habit-unexamined', level: 'question', group: 'habit',
    title: 'The whole cycle is here, and nothing says whom it serves',
    why: 'A prompt, an uncertain reward and something kept are the parts of a habit. A habit can serve the player or only the maker, and the file does not say which.',
    fix: 'Add a care rule: what the habit gives the player, and how they silence the prompts or stop without losing what they kept.',
    basis: 'Nir Eyal\'s own two questions about a habit-forming product: would its maker use it, and does it improve the user\'s life ("Hooked", 2014). Asking for a care rule is this project\'s own rule.',
    run: ({ design, habit, reading }) => {
      const prompted = habit.loops.filter((loop) => loop.prompt);
      const surprise = habit.uncertain > 0 ? `${percent(habit.uncertain)} of actions have an uncertain result` : 'the design leans on surprise';
      return about(prompted.length && reading.levels.unpredictability > 0 && habit.keptFrom && !careRules(design).length,
        `${names(prompted)} ${prompted.length === 1 ? 'has a prompt' : 'have prompts'}, ${surprise}, and players keep something from session ${habit.keptFrom}. Would the player thank you for this habit?`);
    },
  },

  // Care
  {
    id: 'paid-chance', level: 'warning', group: 'care',
    title: 'Real money leads to a random result',
    why: 'Paying for a chance works like gambling. Several countries regulate it, and some players are hurt by it.',
    fix: 'Sell the item itself, or let random rewards only be earned. If you keep it: publish the odds, guarantee a result after a set number of tries, and never offer it to minors.',
    basis: 'This project\'s own rule. Garea et al. (2021) found a small to moderate link between loot box spending and problem gambling, which does not show that one causes the other. Loot box rules differ by country, so check yours.',
    run: (c) => {
      const bought = boughtWithMoney(c);
      return c.design.actions
        .filter((action) => Object.values(action.gains ?? {}).some(isRandomGain))
        .flatMap((action) => {
          const paidWith = Object.keys(action.costs ?? {}).find((id) => bought.has(id));
          if (!paidWith) return [];
          const minors = c.design.players?.minors ? ' You also expect minors to play.' : '';
          return [{ on: action.id, message: `${bought.get(paidWith).join(' → ')} → "${action.name}", and what comes out is random.${minors}` }];
        });
    },
  },
  {
    id: 'paid-progress', level: 'warning', group: 'care',
    title: 'Real money buys progress',
    why: 'Players who do not pay learn that their effort counts for less, and the pressure to pay becomes part of the rules.',
    fix: 'Sell things that change how the game looks, or whole new content. Keep progress and winning for play.',
    basis: 'José Zagal, Staffan Björk and Chris Lewis, "Dark Patterns in the Design of Games" (2013), on monetary dark patterns.',
    run: (c) => {
      const bought = boughtWithMoney(c);
      const decides = new Set(c.design.rules.filter((rule) => rule.type === 'win').flatMap((rule) => Object.keys(rule.when ?? {})));
      return c.design.resources
        .filter((r) => bought.has(r.id) && (r.kind === 'progress' || decides.has(r.id)))
        .map((r) => ({ on: r.id, message: `${bought.get(r.id).join(' → ')}: money ends up as ${r.name}.` }));
    },
  },
  {
    id: 'paid-relief', level: 'warning', group: 'care',
    title: 'The design sells the cure for its own limit',
    why: 'If you sell more turns or energy, you profit from making the limit annoying.',
    fix: 'Make the limit part of the fun and do not sell it, or remove it.',
    basis: 'Zagal, Björk and Lewis (2013), on paying to skip.',
    run: (c) => {
      const bought = boughtWithMoney(c);
      return c.design.resources.filter((r) => r.kind === 'limit' && bought.has(r.id))
        .map((r) => ({ on: r.id, message: `${bought.get(r.id).join(' → ')}: ${r.name} runs out, and more of it is for sale.` }));
    },
  },
  {
    id: 'no-spending-limit', level: 'warning', group: 'care',
    title: 'Nothing limits what a player can spend',
    why: 'A small number of players can spend far more than they can afford.',
    fix: 'Add a care rule that mentions the money resource: a cap, a running total and an easy way to undo a purchase.',
    basis: 'This project\'s own rule.',
    run: ({ design }) => design.resources
      .filter((r) => r.kind === 'money' && design.actions.some((action) => Object.hasOwn(action.costs ?? {}, r.id))
        && !careRules(design).some((rule) => mentions(rule.text).includes(r.id)))
      .map((r) => ({ on: r.id, message: `No care rule mentions {${r.id}}. What stops someone from spending too much?` })),
  },
  {
    id: 'punishes-absence', level: 'warning', group: 'care',
    title: 'Staying away may cost the player',
    why: 'People who come back out of fear of losing something tend to leave for good the first time life gets in the way.',
    fix: 'Pause instead of punishing, allow free repairs, and write that down as a care rule.',
    basis: 'Yu-kai Chou on the cost of relying on Loss & Avoidance; the rule itself is this project\'s own.',
    run: ({ design }) => {
      const used = new Set([
        ...design.actions.flatMap((action) => action.cards ?? []),
        ...Object.values(design.journey ?? {}).flatMap((phase) => phase.cards ?? []),
      ]);
      const cards = [...used].map((id) => cardsFor(design).get(id)).filter((card) => card.pressure);
      return about(cards.length && !careRules(design).length, `The design uses ${names(cards)}, and no care rule says what happens to someone who takes a break.`);
    },
  },
  {
    id: 'no-stopping-point', level: 'question', group: 'care',
    title: 'Nothing tells the player they can stop',
    why: 'A good session has an end. Without one, people stop when they are tired, and remember that feeling.',
    fix: 'Let something run out, end the session with a rule, or add a care rule that marks a good moment to stop.',
    basis: 'This project\'s own rule.',
    run: ({ design }) => {
      const limited = new Set(design.resources.filter((r) => r.kind === 'limit').map((r) => r.id));
      const runsOut = design.actions.some((action) => Object.keys(action.costs ?? {}).some((id) => limited.has(id)));
      // When the whole game is one sitting, the end of the game is the end of the sitting.
      const ends = design.rules.some((rule) => rule.ends === 'session' || (design.lasts === 1 && isEnding(rule)));
      return about(!runsOut && !careRules(design).length && !ends,
        'How does the player know that this is a good moment to stop?');
    },
  },

  // People
  {
    id: 'person-like-anyone', level: 'question', group: 'people',
    title: 'Nothing sets a person apart',
    why: 'The simulation only sees numbers. Without any, this person plays exactly like someone who follows the loops, and the results look as if they said something about them.',
    fix: 'Write how they behave in "player", or what is different for them in "change".',
    basis: 'This project\'s own rule.',
    run: ({ design }) => (design.people ?? []).filter(({ player = {}, change = {} }) => !Object.keys(player).length && !Object.keys(change).length)
      .map(({ id, name }) => ({ on: id, message: `What does "${name}" do differently, or what is different for them?` })),
  },
  {
    id: 'person-evidence', level: 'question', group: 'people',
    title: 'A person\'s numbers have no source',
    why: 'Numbers that are marked as asked or measured get more trust than a guess. Whoever reads this next has to be able to see why.',
    fix: 'Write who you asked, or what was counted and when, in "because". Or set "basis" to "guess", which is fine to start with.',
    basis: 'This project\'s own rule.',
    run: ({ design }) => (design.people ?? []).filter(({ basis, because }) => ['asked', 'measured'].includes(basis) && !because?.trim())
      .map(({ id, name, basis }) => ({ on: id, message: basis === 'asked' ? `Who told you this about "${name}"?` : `Where were the numbers of "${name}" measured?` })),
  },

  // Nationwide designs. These only run when the file has a "nation" part.
  ...[
    {
      id: 'nation-no-way-out', level: 'warning',
      title: 'Nothing protects people who say no',
      why: 'A player can delete a game. Nobody can delete their country, so saying no has to be safe by design.',
      fix: 'Add a care rule with the id "voluntary": taking part is voluntary, saying no costs nothing, and people can see and delete what is stored about them.',
      basis: 'This project\'s own rule.',
      run: ({ design }) => about(!careRules(design).some((rule) => rule.id === 'voluntary'), `No care rule called "voluntary" says that people in ${placeOf(design)} are free to say no.`),
    },
    {
      id: 'nation-goals', level: 'question',
      title: 'The goals are not ranked',
      why: 'Goals for a country compete for the same money and attention. Two teams with the same budget build different things if nobody has said which goal wins.',
      fix: 'List at least two of the eight goals in "nation.goals", most important first.',
      basis: 'The ranked Nation Goals of the Nationcraft Framework, Yu-kai Chou.',
      run: ({ design }) => about((design.nation.goals?.length ?? 0) < 2, `What matters most for ${placeOf(design)}, and what comes second?`),
    },
    {
      id: 'nation-conditions', level: 'question',
      title: 'No starting condition is scored',
      why: 'The same programme can work in one country and fail in the next, because the people and the institutions are different.',
      fix: 'Score the conditions that could stop this design. Three honest scores are worth more than eighteen guesses.',
      basis: 'The Nation Variables of the Nationcraft Framework, Yu-kai Chou.',
      run: ({ design }) => about(!conditionsOf(design.nation).length, `Which conditions in ${placeOf(design)} will decide whether this works?`),
    },
    {
      id: 'nation-evidence', level: 'question',
      title: 'A score has no reason',
      why: 'A number about a whole country is easy to believe and easy to get wrong.',
      fix: 'Write how you know in "because": a survey, a statistic, or who you asked.',
      basis: 'This project\'s own rule.',
      run: ({ design }) => conditionsOf(design.nation).filter(({ because }) => !because?.trim())
        .map(({ id, name, score }) => ({ on: id, message: `How do you know that ${name} is ${score} in ${placeOf(design)}?` })),
    },
    {
      id: 'nation-condition-open', level: 'question',
      title: 'A strong condition has no answer yet',
      why: 'Conditions near either end of the scale shape the design most. Low ones slow it down. High ones make it easy to push through something that is wrong.',
      fix: 'Write what the design does about it in "so".',
      basis: 'The Nation Variables, their scale and its low and high bands come from the Nationcraft Framework, Yu-kai Chou. The wording of the questions is this project\'s own.',
      run: ({ design }) => conditionsOf(design.nation).filter(({ side, so }) => side && !so?.trim())
        .map(({ id, name, score, ask }) => ({ on: id, message: `${name} is ${score}. ${ask}` })),
    },
    {
      id: 'nation-precedent', level: 'question',
      title: 'Nobody has looked at who tried this before',
      why: 'Something similar has usually been tried. What differed there tells you more than the success story.',
      fix: 'Fill in "nation.precedent": what was done, which conditions were alike, and which were not.',
      basis: 'Matching a country to historical cases, from the Nationcraft Framework, Yu-kai Chou.',
      run: ({ design }) => about(!design.nation.precedent, `Which place with conditions like ${placeOf(design)} has tried something like this?`),
    },
    {
      id: 'nation-one-citizen', level: 'question',
      title: 'Everyone is treated as the same person',
      why: 'What is easy for someone with a car and free weekends can be impossible for someone who works nights.',
      fix: 'List at least two groups in "nation.groups", with what could keep each of them out.',
      basis: 'Yu-kai Chou\'s article on applying the Octalysis Framework to public policy, on citizens not being one average person.',
      run: ({ design }) => about((design.nation.groups?.length ?? 0) < 2, 'Who are the different people this has to work for, and who is easiest to leave out?'),
    },
    {
      id: 'nation-slow-start', level: 'question',
      title: 'The first result comes late for people who want it soon',
      why: 'Where a promise about later counts for little, people leave before a slow programme has shown them anything.',
      fix: 'Give something that lasts in the first sessions, or say who keeps people going until then.',
      basis: 'Time Orientation in the Nationcraft Framework, Yu-kai Chou. The comparison with the simulation is this project\'s own.',
      run: ({ design, model, play }) => {
        const patience = conditionsOf(design.nation).find(({ id }) => id === 'time-orientation');
        if (patience?.side !== 'low') return [];
        const lasting = design.actions.filter((action) => [...model.gives(action)].some((id) => model.resources.get(id).kind === 'progress'));
        const first = Math.min(...lasting.map((action) => play.actions[action.id].first ?? Infinity));
        return about(first > 3, `Time Orientation is ${patience.score}, and a typical player has ${first === Infinity ? 'nothing lasting to show at the end' : `nothing lasting to show before session ${first}`}. What keeps them here until then?`);
      },
    },
    {
      id: 'nation-penalty', level: 'question',
      title: 'People can lose standing',
      why: 'When a government keeps the score, a lost point can turn into a lost right.',
      fix: 'Take the penalty out, or write a care rule: what can be lost, who decides, and how to appeal.',
      basis: 'This project\'s own rule.',
      run: ({ design, model }) => {
        const isKind = (...kinds) => (id) => kinds.includes(model.resources.get(id).kind);
        const lost = new Set(design.actions.flatMap((action) => [
          ...Object.keys(action.risk?.lose ?? {}).filter(isKind('progress', 'spend')),
          ...Object.keys(action.costs ?? {}).filter(isKind('progress')),
        ]));
        return [...lost].filter((id) => !careRules(design).some((rule) => mentions(rule.text).includes(id)))
          .map((id) => ({ on: id, message: `People can lose ${model.resources.get(id).name}. What does that cost them in real life, who decides it, and how do they appeal?` }));
      },
    },
  ].map((check) => ({ ...check, group: 'nation', run: (context) => (context.design.nation ? check.run(context) : []) })),
];

export const checksById = new Map(checks.map((check) => [check.id, check]));
