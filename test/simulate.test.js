import assert from 'node:assert/strict';
import { test } from 'node:test';
import { simulate } from '../src/simulate.js';

const design = (parts) => ({ resources: [], actions: [], loops: [], rules: [], ...parts });
const coins = { id: 'coin', name: 'Coins', kind: 'spend' };
const earn = { id: 'earn', name: 'Earn', does: '', gains: { coin: 1 } };
const mids = (play, id) => play.resources[id].map((point) => point.mid);

test('the same seed gives the same result, and another seed differs', () => {
  const dice = design({
    resources: [coins], actions: [{ ...earn, gains: { coin: [1, 6] } }],
    loops: [{ id: 'l', name: '', scale: 'moment', steps: ['earn'], repeat: 5 }],
  });
  assert.deepEqual(simulate(dice, { seed: 7 }), simulate(dice, { seed: 7 }));
  assert.notDeepEqual(simulate(dice, { seed: 7 }), simulate(dice, { seed: 8 }));
});

test('whole-number ranges roll like dice', () => {
  const dice = design({
    resources: [{ ...coins, resets: true }], actions: [{ ...earn, gains: { coin: [1, 6] } }],
    loops: [{ id: 'l', name: '', scale: 'moment', steps: ['earn'] }],
  });
  const { flow, resources } = simulate(dice, { sessions: 100, trials: 100 });
  assert.ok(Math.abs(flow.coin.earned - 3.5) < 0.1);
  assert.ok(resources.coin.every(({ low, high }) => Number.isInteger(low) && low >= 1 && high <= 6));
});

test('nested loops repeat, and a step the player cannot afford ends the round', () => {
  const shop = design({
    resources: [{ id: 'energy', name: '', kind: 'limit', start: 3, resets: true }, coins, { id: 'hat', name: '', kind: 'progress' }],
    actions: [{ ...earn, costs: { energy: 1 } }, { id: 'buy', name: '', does: '', costs: { coin: 5 }, gains: { hat: 1 } }],
    loops: [{ id: 'work', name: '', scale: 'moment', steps: ['earn'], repeat: 10 }, { id: 'day', name: '', scale: 'session', steps: ['work', 'buy'] }],
  });
  const play = simulate(shop, { sessions: 4 });
  assert.deepEqual(mids(play, 'coin'), [3, 1, 4, 2]);
  assert.deepEqual(mids(play, 'hat'), [0, 1, 1, 2]);
  assert.equal(play.actions.buy.first, 2);
});

test('a step marked ? is skipped and the round goes on', () => {
  const loop = (step) => design({
    resources: [coins, { id: 'hat', name: '', kind: 'progress' }],
    actions: [{ id: 'buy', name: '', does: '', costs: { coin: 2 }, gains: { hat: 1 } }, earn],
    loops: [{ id: 'l', name: '', scale: 'session', steps: [step, 'earn'] }],
  });
  assert.equal(simulate(loop('buy')).actions.earn.reached, 0);
  assert.equal(simulate(loop('buy?')).actions.earn.reached, 1);
});

test('an optional step is skipped when everything it gives is full', () => {
  const heal = design({
    resources: [{ ...coins, start: 10 }, { id: 'health', name: '', kind: 'limit', start: 5, cap: 5 }],
    actions: [{ id: 'heal', name: '', does: '', costs: { coin: 1 }, gains: { health: 1 } }],
    loops: [{ id: 'l', name: '', scale: 'moment', steps: ['heal?'] }],
  });
  assert.equal(simulate(heal).actions.heal.reached, 0);
});

test('caps, needs, scaling costs and scaling gains are respected', () => {
  const farm = design({
    resources: [{ ...coins, start: 1, cap: 10 }, { id: 'field', name: '', kind: 'progress', start: 1 }],
    actions: [
      { ...earn, gains: { coin: { amount: 2, per: 'field' } } },
      { id: 'grow', name: '', does: '', needs: { coin: 3 }, costs: { coin: { amount: 3, per: 'field' } }, gains: { field: 1 } },
    ],
    loops: [{ id: 'l', name: '', scale: 'session', steps: ['earn', 'grow?'] }],
  });
  const play = simulate(farm, { sessions: 5 });
  assert.deepEqual(mids(play, 'coin'), [0, 4, 2, 8, 1]);
  assert.deepEqual(mids(play, 'field'), [2, 2, 3, 3, 4]);
});

test('losing a session does not stop the long game', () => {
  const run = design({
    resources: [{ id: 'health', name: '', kind: 'limit', start: 1, resets: true }, coins, { id: 'power', name: '', kind: 'progress' }],
    actions: [{ ...earn, risk: { chance: 1, lose: { health: 1 } } }, { id: 'train', name: '', does: '', costs: { coin: 1 }, gains: { power: 1 } }],
    loops: [{ id: 'fight', name: '', scale: 'session', steps: ['earn'], repeat: 9 }, { id: 'grow', name: '', scale: 'long', steps: ['train'] }],
    rules: [
      { id: 'dead', type: 'lose', text: '', when: { health: { atMost: 0 } }, ends: 'session' },
      { id: 'strong', type: 'win', text: '', when: { power: 4 } },
    ],
  });
  const play = simulate(run, { sessions: 10 });
  assert.equal(play.actions.earn.perSession, 1);
  assert.equal(play.endings.dead.perSession, 1);
  assert.deepEqual(play.endings.strong, { share: 1, session: 4, halfBy: 4, perSession: 0.25 });
  assert.equal(play.resources.power.length, 4);
});

test('a long loop goes on after a session that ends early, whatever else was waiting', () => {
  const run = design({
    resources: [{ id: 'health', name: '', kind: 'limit', start: 1, resets: true }],
    actions: [
      { ...earn, gains: {}, risk: { chance: 1, lose: { health: 1 } } },
      { id: 'rest', name: '', does: '' },
      { id: 'train', name: '', does: '' },
    ],
    loops: [
      { id: 'battle', name: '', scale: 'moment', steps: ['earn'], repeat: 3 },
      { id: 'evening', name: '', scale: 'session', steps: ['rest'] },
      { id: 'season', name: '', scale: 'long', steps: ['train'] },
    ],
    rules: [{ id: 'dead', type: 'lose', text: '', when: { health: { atMost: 0 } }, ends: 'session' }],
  });
  const { actions } = simulate(run, { sessions: 10 });
  assert.deepEqual([actions.earn, actions.rest, actions.train].map(({ perSession }) => perSession), [1, 0, 1]);
  run.rules = [];
  assert.equal(simulate(run, { sessions: 10, player: { stopsAfter: 2 } }).actions.train.perSession, 1);
});

test('one endless session does not stop the long loops of the next ones', () => {
  const run = design({
    resources: [{ id: 'fuel', name: '', kind: 'limit', start: 1999 }, { id: 'power', name: '', kind: 'progress' }],
    actions: [{ id: 'burn', name: '', does: '', costs: { fuel: 1 } }, { id: 'rest', name: '', does: '' }, { id: 'train', name: '', does: '', gains: { power: 1 } }],
    loops: [
      { id: 'burning', name: '', scale: 'moment', steps: ['burn'], repeat: 1999 },
      { id: 'evening', name: '', scale: 'session', steps: ['rest'], repeat: 5 },
      { id: 'season', name: '', scale: 'long', steps: ['train'] },
    ],
    rules: [],
  });
  const { cutShort, actions } = simulate(run, { sessions: 5, player: { stopsAfter: 3000 } });
  assert.equal(cutShort, true);
  assert.equal(actions.train.perSession, 0.8, 'every session but the endless one');
  run.rules = [{ id: 'tired', type: 'end', text: '', when: { fuel: { atMost: 0 } }, ends: 'session' }];
  run.resources[0].start = 1000;
  assert.equal(simulate(run, { sessions: 5 }).actions.train.perSession, 1);
});

test('a sitting inside a long loop still ends by its own rules', () => {
  const run = (long) => design({
    resources: [{ id: 'health', name: '', kind: 'limit', start: 1, resets: true }, coins, { id: 'power', name: '', kind: 'progress' }],
    actions: [{ ...earn, risk: { chance: 0.5, lose: { health: 1 } } }, { id: 'train', name: '', does: '', costs: { coin: 3 }, gains: { power: 1 } }],
    loops: [{ id: 'fight', name: '', scale: 'session', steps: ['earn'], repeat: 9 }, { id: 'grow', name: '', scale: 'long', steps: long }],
    rules: [
      { id: 'dead', type: 'lose', text: '', when: { health: { atMost: 0 } }, ends: 'session' },
      { id: 'strong', type: 'win', text: '', when: { power: 3 } },
    ],
  });
  const beside = simulate(run(['train?']));
  assert.ok(beside.endings.dead.perSession > 0.9);
  assert.deepEqual(simulate(run(['fight', 'train?'])), beside);
});

test('ending the game goes before ending the session, whichever rule comes first', () => {
  const rules = [
    { id: 'tired', type: 'lose', text: '', when: { coin: 5 }, ends: 'session' },
    { id: 'rich', type: 'win', text: '', when: { coin: 5 } },
  ];
  for (const order of [rules, rules.toReversed()]) {
    const play = simulate(design({ resources: [coins], actions: [earn], loops: [{ id: 'l', name: '', scale: 'session', steps: ['earn'], repeat: 9 }], rules: order }));
    assert.equal(play.endings.rich.share, 1);
    assert.equal(play.endings.tired, undefined);
  }
});

test('what a risk takes counts as spent, and only what was really there', () => {
  const smuggle = design({
    resources: [coins], actions: [{ ...earn, gains: { coin: 4 }, risk: { chance: 1, lose: { coin: 10 } } }],
    loops: [{ id: 'l', name: '', scale: 'session', steps: ['earn'] }],
  });
  assert.deepEqual(simulate(smuggle).flow.coin, { earned: 4, spent: 4 });
});

test('real money is never spent', () => {
  const shop = design({
    resources: [{ id: 'euro', name: '', kind: 'money', start: 100 }, coins],
    actions: [{ ...earn, costs: { euro: 1 } }],
    loops: [{ id: 'l', name: '', scale: 'moment', steps: ['earn?'] }],
  });
  assert.equal(simulate(shop).actions.earn.reached, 0);
});

test('huge repeats are cut short instead of hanging', () => {
  const wild = design({
    resources: [coins], actions: [earn],
    loops: [{ id: 'a', name: '', scale: 'moment', steps: ['earn'], repeat: 1000 }, { id: 'b', name: '', scale: 'session', steps: ['a'], repeat: 1000 }],
  });
  const started = performance.now();
  const play = simulate(wild, { sessions: 365 });
  assert.equal(play.cutShort, true);
  assert.ok(performance.now() - started < 10_000);
});
