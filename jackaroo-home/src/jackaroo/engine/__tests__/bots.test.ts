import { test } from 'node:test';
import assert from 'node:assert/strict';
import { START_INDEX, TRACK_LEN } from '../board';
import { makeRng } from '../cards';
import {
  BOT_PROFILES,
  botProfileFor,
  botThinkMs,
  chooseBotAction,
  type BotProfileId,
} from '../bots';
import { createGame } from '../game';
import { actionKey, getLegalActions } from '../moves';
import { buildMarbles, pick, testState } from './helpers';

const PROFILES: BotProfileId[] = ['aggressive', 'defensive', 'balanced', 'risky', 'strategic'];

test('all five bot profiles exist with sane weights and think ranges', () => {
  for (const id of PROFILES) {
    const p = BOT_PROFILES[id];
    assert.equal(p.id, id);
    assert.ok(p.thinkMs[0] >= 500 && p.thinkMs[1] <= 2500 && p.thinkMs[0] < p.thinkMs[1]);
    assert.ok(p.weights.ownLoss >= p.weights.capture, `${id} should fear losing its own marbles at least as much as it loves captures`);
  }
  assert.equal(botProfileFor('blue'), 'strategic');
  assert.equal(botProfileFor('red'), 'aggressive');
  assert.equal(botProfileFor('green'), 'defensive');
  const rng = makeRng(9);
  const ms = botThinkMs('balanced', () => rng.next());
  assert.ok(ms >= BOT_PROFILES.balanced.thinkMs[0] && ms <= BOT_PROFILES.balanced.thinkMs[1]);
});

test('bots always pick a legal action and are deterministic for a fixed rng seed', () => {
  const start = createGame({ seed: 11 });
  for (const id of PROFILES) {
    const a = chooseBotAction(start, id, makeRng(5).next);
    const b = chooseBotAction(start, id, makeRng(5).next);
    assert.ok(a && b);
    const legalKeys = new Set(getLegalActions(start).map(actionKey));
    assert.ok(legalKeys.has(actionKey(a!.action)));
    assert.equal(actionKey(a!.action), actionKey(b!.action));
  }
});

test('bots choose to capture a free opponent marble', () => {
  const c = 30;
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', cell: c },
    'gold-1': { zone: 'track', cell: c + 25 },
    'red-0': { zone: 'track', cell: c + 3 },
  });
  const s = testState({
    marbles,
    hands: { gold: ['3S', '2S'], red: ['KS', 'QH'], blue: ['5S'], green: ['6S'] },
  });
  for (const id of PROFILES) {
    const choice = chooseBotAction(s, id, makeRng(3).next);
    assert.ok(choice);
    assert.equal(choice!.action.kind, 'walk');
    assert.equal(choice!.action.kind === 'walk' ? choice!.action.marbleId : '', 'gold-0', `${id} should capture`);
    assert.equal(choice!.action.kind === 'walk' ? choice!.action.steps : 0, 3);
  }
});

test('bots avoid sending their partner marble home when another move exists', () => {
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', cell: 10 },
    'blue-0': { zone: 'track', cell: 13 },
    'gold-1': { zone: 'track', cell: 20 },
  });
  const s = testState({
    marbles,
    hands: { gold: ['3S'], red: ['KS'], blue: ['5S'], green: ['6S'] },
  });
  for (const id of PROFILES) {
    const choice = chooseBotAction(s, id, makeRng(3).next);
    assert.ok(choice);
    assert.equal(choice!.action.kind === 'walk' ? choice!.action.marbleId : '', 'gold-1', `${id}`);
  }
});

test('bots bring out a marble early rather than shuffling a lone marble instead', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 1 } });
  const s = testState({
    marbles,
    hands: { gold: ['AS', '2S'], red: ['KS'], blue: ['5S'], green: ['6S'] },
  });
  const choice = chooseBotAction(s, 'strategic', makeRng(21).next);
  assert.ok(choice);
  assert.equal(choice!.action.kind, 'enter');
});

test('bots burn the least useful card when stuck', () => {
  const s = testState({
    marbles: buildMarbles({ 'gold-0': { zone: 'safe', place: 3, slot: 0 } }),
    hands: { gold: ['4H', '2S'], red: ['KS', 'QS', 'JS'], blue: ['5S'], green: ['6S'] },
  });
  for (const id of PROFILES) {
    const choice = chooseBotAction(s, id, makeRng(17).next);
    assert.ok(choice);
    assert.equal(choice!.action.kind, 'burn', `${id} burns instead of passing`);
    assert.ok(['4H', '2S'].includes(choice!.action.card));
  }
  for (const id of ['balanced', 'strategic', 'defensive'] as BotProfileId[]) {
    const choice = chooseBotAction(s, id, makeRng(17).next);
    assert.equal(choice!.action.card, '2S', `${id} keeps the stronger 4 and burns the 2`);
  }
});

test('bots do not cheat: decisions depend only on the acting player hand, not opponents cards', () => {
  const c = 30;
  const base: Parameters<typeof buildMarbles>[0] = {
    'gold-0': { zone: 'track', cell: c },
    'gold-1': { zone: 'track', cell: c + 25 },
    'red-0': { zone: 'track', cell: c + 3 },
  };
  const s1 = testState({ marbles: buildMarbles(base), hands: { gold: ['3S', '2S'], red: ['KS', 'QH'], blue: ['5S'], green: ['6S'] } });
  const s2 = testState({ marbles: buildMarbles(base), hands: { gold: ['3S', '2S'], red: ['7D', '9C'], blue: ['AD'], green: ['4H'] } });
  for (const id of PROFILES) {
    const a = chooseBotAction(s1, id, makeRng(5).next);
    const b = chooseBotAction(s2, id, makeRng(5).next);
    assert.equal(actionKey(a!.action), actionKey(b!.action));
  }
});

test('bot can execute a forced burn without moving', () => {
  const s = testState({
    marbles: buildMarbles({ 'gold-0': { zone: 'track', progress: 10 } }),
    turn: 'gold',
    forceBurn: 'gold',
    hands: { gold: ['2S', 'AS', '7H'], blue: ['5S'] },
  });
  const choice = chooseBotAction(s, 'balanced', makeRng(2).next);
  assert.ok(choice);
  const legal = getLegalActions(s);
  assert.ok(legal.some((a) => actionKey(a) === actionKey(choice!.action)));
  assert.equal(choice!.action.kind, 'burn');
  const act = pick(legal, (a) => actionKey(a) === actionKey(choice!.action));
  assert.equal(act.kind === 'burn' ? act.card : '', '2S', 'least useful card is burned');
  void START_INDEX;
  void TRACK_LEN;
});
