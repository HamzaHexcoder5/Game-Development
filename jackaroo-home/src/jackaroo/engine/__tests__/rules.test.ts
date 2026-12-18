import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_PROGRESS, SAFE_START, START_INDEX, TRACK_LEN } from '../board';
import { buildDeck, makeRng, shuffle } from '../cards';
import { applyAction, applyUnchecked, checkInvariants, createGame, makeInitialMarbles } from '../game';
import {
  actionKey,
  absCell,
  computeProtections,
  getLegalActions,
  legalActionsForCard,
  simulateMove,
} from '../moves';
import type { GameState, LegalAction } from '../types';
import { actionsFor, buildMarbles, cellAt, pick, testState } from './helpers';

function cardActions(state: GameState, card: string): LegalAction[] {
  return legalActionsForCard(state, state.turn, card);
}

test('deck: 52 unique cards, all ranks and suits present', () => {
  const deck = buildDeck();
  assert.equal(deck.length, 52);
  assert.equal(new Set(deck).size, 52);
  for (const r of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']) {
    for (const s of ['S', 'H', 'D', 'C']) {
      assert.ok(deck.includes(`${r}${s}`), `missing ${r}${s}`);
    }
  }
});

test('shuffle is deterministic per seed and is a real permutation', () => {
  const base = buildDeck();
  const a = shuffle(base, makeRng(42));
  const b = shuffle(base, makeRng(42));
  const c = shuffle(base, makeRng(43));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.deepEqual(a.slice().sort(), base.slice().sort());
  assert.notDeepEqual(a, base);
});

test('createGame deals 5 cards each, keeps 32 in stock, starts with gold', () => {
  const g = createGame({ seed: 7, starter: 'gold' });
  for (const t of ['gold', 'red', 'blue', 'green'] as const) {
    assert.equal(g.players[t].hand.length, 5);
  }
  assert.equal(g.stock.length, 32);
  assert.equal(g.discard.length, 0);
  assert.equal(g.turn, 'gold');
  assert.equal(g.dealNumber, 1);
  const all = new Set([
    ...g.stock,
    ...g.players.gold.hand,
    ...g.players.red.hand,
    ...g.players.blue.hand,
    ...g.players.green.hand,
  ]);
  assert.equal(all.size, 52);
  assert.deepEqual(checkInvariants(g), []);
  assert.deepEqual(createGame({ seed: 7 }), g);
  assert.notDeepEqual(createGame({ seed: 8 }), g);
});

test('createGame respects a custom starting seat and deals 5 to everyone', () => {
  const g = createGame({ seed: 3, starter: 'red' });
  assert.equal(g.turn, 'red');
  for (const t of ['gold', 'red', 'blue', 'green'] as const) {
    assert.equal(g.players[t].hand.length, 5);
  }
});

test('all 16 marbles start at home in distinct pad slots', () => {
  const g = createGame({ seed: 1 });
  assert.equal(g.marbles.length, 16);
  for (const x of g.marbles) {
    assert.equal(x.zone, 'home');
    assert.ok(x.slot >= 0 && x.slot <= 3);
  }
  assert.equal(new Set(g.marbles.map((x) => `${x.owner}:${x.slot}`)).size, 16);
  assert.equal(makeInitialMarbles().length, 16);
});

test('Ace and King can enter from home; other cards cannot', () => {
  const s = testState({ hands: { gold: ['AS', '5H'] } });
  const a = cardActions(s, 'AS');
  assert.equal(a.length, 4);
  assert.ok(a.every((x) => x.kind === 'enter'));
  assert.equal(cardActions(s, '5H').length, 0);
  const s2 = testState({ hands: { gold: ['KS', 'AH'] } });
  assert.equal(cardActions(s2, 'KS').filter((x) => x.kind === 'enter').length, 4);
  assert.equal(cardActions(s2, 'AH').filter((x) => x.kind === 'enter').length, 4);
});

test('enter moves marble to own start cell and captures an opponent sitting there', () => {
  const start = START_INDEX.gold;
  const redProgress = cellAt('red', start);
  assert.notEqual(redProgress, 0);
  const marbles = buildMarbles({
    'gold-0': { zone: 'home' },
    'red-0': { zone: 'track', progress: redProgress },
  });
  const s = testState({ marbles, hands: { gold: ['KS'], blue: ['2S'] } });
  const enter = pick(getLegalActions(s), (a) => a.kind === 'enter');
  const res = applyUnchecked(s, enter);
  assert.ok(res.ok);
  if (!res.ok) return;
  const goldMarble = res.state.marbles.find((m) => m.id === 'gold-0')!;
  assert.equal(goldMarble.zone, 'track');
  assert.equal(goldMarble.progress, 0);
  assert.equal(res.state.marbles.find((m) => m.id === 'red-0')!.zone, 'home');
  const types = res.events.map((e) => e.type);
  assert.ok(types.includes('MOVE'));
  assert.ok(types.includes('CAPTURE'));
  assert.ok(types.includes('TURN_CHANGED'));
  assert.equal(res.state.discard[res.state.discard.length - 1], 'KS');
  assert.deepEqual(checkInvariants(res.state), []);
});

test('enter is blocked while your own marble sits on your base', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 0 } });
  const s = testState({ marbles, hands: { gold: ['AS'] } });
  const acts = cardActions(s, 'AS');
  assert.ok(acts.every((a) => a.kind !== 'enter'), 'no enter while own base occupied');
  const walks = acts.filter((a) => a.kind === 'walk');
  assert.deepEqual(
    walks.map((a) => (a.kind === 'walk' ? a.steps : 0)).sort((x, y) => x - y),
    [1, 11],
  );
});

test('a marble on its own base is protected from capture, passing and swapping', () => {
  const start = START_INDEX.gold;
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', progress: 0 },
    'red-0': { zone: 'track', cell: (start - 3 + TRACK_LEN) % TRACK_LEN },
    'red-1': { zone: 'track', cell: (start - 6 + TRACK_LEN) % TRACK_LEN },
  });
  assert.equal(simulateMove(marbles, 'red-0', 3), null, 'cannot land on protected base');
  assert.equal(simulateMove(marbles, 'red-1', 6), null, 'cannot pass protected base');
  assert.ok(simulateMove(marbles, 'red-1', 2), 'can stop short');
  const prot = computeProtections(marbles);
  assert.ok(prot.base.has('gold-0'));
  assert.equal(prot.wall.size, 0, 'no marble is adjacent here');
  const s = testState({ marbles, hands: { red: ['JS'] }, turn: 'red' });
  assert.equal(cardActions(s, 'JS').length, 0, 'protected marble cannot be a swap target');
});

test('walls: front marble of two neighbours is protected, back marble is exposed', () => {
  const c = 30;
  const marbles = buildMarbles({
    'red-0': { zone: 'track', cell: c },
    'red-1': { zone: 'track', cell: c + 1 },
    'gold-0': { zone: 'track', cell: c - 2 },
  });
  const prot = computeProtections(marbles);
  assert.ok(prot.wall.has('red-1'));
  assert.ok(!prot.wall.has('red-0'));
  assert.equal(simulateMove(marbles, 'gold-0', 5), null, 'cannot pass wall front');
  assert.equal(simulateMove(marbles, 'gold-0', 3), null, 'cannot land on wall front');
  const cap = simulateMove(marbles, 'gold-0', 2);
  assert.ok(cap, 'can land on exposed back marble');
  assert.equal(cap!.captured?.marbleId, 'red-0');
  if (cap!.to.zone === 'track') assert.equal(cap!.to.cell, c);
  const apart = buildMarbles({
    'red-0': { zone: 'track', cell: c },
    'red-1': { zone: 'track', cell: c + 2 },
    'gold-0': { zone: 'track', cell: c - 2 },
  });
  const noWall = simulateMove(apart, 'gold-0', 4);
  assert.ok(noWall, 'non-adjacent marbles do not form a wall');
  assert.equal(noWall!.captured?.marbleId, 'red-1');
  const passOver = simulateMove(apart, 'gold-0', 3);
  assert.ok(passOver && passOver.captured === undefined);
});

test('own colour cannot be passed but can be landed on and sent home', () => {
  const c = 40;
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', cell: c },
    'gold-1': { zone: 'track', cell: c - 2 },
  });
  assert.equal(simulateMove(marbles, 'gold-1', 4), null, 'cannot jump over own marble');
  const cap = simulateMove(marbles, 'gold-1', 2);
  assert.ok(cap, 'can land on own marble');
  assert.equal(cap!.captured?.owner, 'gold');
  assert.equal(cap!.marbles.find((m) => m.id === 'gold-0')!.zone, 'home');
  assert.equal(cap!.marbles.find((m) => m.id === 'gold-1')!.zone, 'track');
});

test('other colours can be passed freely and captured only by landing', () => {
  const c = 50;
  const marbles = buildMarbles({
    'red-0': { zone: 'track', cell: c },
    'gold-0': { zone: 'track', cell: c - 3 },
  });
  const pass = simulateMove(marbles, 'gold-0', 5);
  assert.ok(pass);
  assert.equal(pass!.captured, undefined);
  const land = simulateMove(marbles, 'gold-0', 3);
  assert.ok(land);
  assert.equal(land!.captured?.marbleId, 'red-0');
  const s = testState({ marbles, hands: { gold: ['5S', '3H'] } });
  const five = pick(cardActions(s, '5S'), (a) => a.kind === 'walk');
  const r1 = applyUnchecked(s, five);
  assert.ok(r1.ok && r1.events.every((e) => e.type !== 'CAPTURE'));
  const three = pick(cardActions(s, '3H'), (a) => a.kind === 'walk');
  const r2 = applyUnchecked(s, three);
  assert.ok(r2.ok && r2.events.some((e) => e.type === 'CAPTURE'));
});

test('partner marble: landing on it sends it home', () => {
  const marbles = buildMarbles({
    'blue-0': { zone: 'track', cell: 32 },
    'gold-0': { zone: 'track', cell: 29 },
  });
  const res = simulateMove(marbles, 'gold-0', 3);
  assert.ok(res);
  assert.equal(res!.captured?.owner, 'blue');
  assert.equal(res!.marbles.find((m) => m.id === 'blue-0')!.zone, 'home');
});

test('exact count into the safe zone and lane blocking', () => {
  const marbles = buildMarbles({
    'gold-0': { zone: 'safe', place: 2, slot: 1 },
    'gold-1': { zone: 'track', progress: 74 },
  });
  const deeper = simulateMove(marbles, 'gold-0', 2);
  assert.ok(deeper && deeper.to.zone === 'safe' && deeper.to.place === 4, 'place 2 + 2 = place 4');
  assert.equal(simulateMove(marbles, 'gold-0', 3), null, 'cannot overshoot place 4');
  assert.equal(simulateMove(marbles, 'gold-1', 5), null, 'lane place 2 blocks path to place 4');
  const intoOne = simulateMove(marbles, 'gold-1', 2);
  assert.ok(intoOne && intoOne.to.zone === 'safe' && intoOne.to.place === 1, 'place 1 is free');
  assert.equal(simulateMove(marbles, 'gold-1', 3), null, 'cannot land on occupied place 2');
  assert.equal(simulateMove(marbles, 'gold-1', 4), null, 'cannot pass over occupied place 2');
  const freeLane = buildMarbles({ 'gold-1': { zone: 'track', progress: 74 } });
  const toEnd = simulateMove(freeLane, 'gold-1', 5);
  assert.ok(toEnd && toEnd.to.zone === 'safe' && toEnd.to.place === 4);
  assert.equal(simulateMove(freeLane, 'gold-1', 6), null, 'cannot overshoot from track');
  const one = simulateMove(freeLane, 'gold-1', 1);
  assert.ok(one && one.to.zone === 'track');
  const two = simulateMove(freeLane, 'gold-1', 2);
  assert.ok(two && two.to.zone === 'safe' && two.to.place === 1);
  const blockedEntry = buildMarbles({
    'gold-0': { zone: 'safe', place: 1, slot: 0 },
    'gold-1': { zone: 'track', progress: 72 },
  });
  assert.equal(simulateMove(blockedEntry, 'gold-1', 4), null, 'cannot land on occupied place 1');
  assert.equal(simulateMove(blockedEntry, 'gold-1', 5), null, 'cannot jump over place 1 to place 2');
  assert.ok(simulateMove(blockedEntry, 'gold-1', 3), 'can stop short on track');
  assert.equal(MAX_PROGRESS, SAFE_START + 3);
});

test('4 moves backwards, wraps from base, never enters or leaves the safe lane', () => {
  const s1 = buildMarbles({ 'gold-0': { zone: 'track', progress: 10 } });
  const back = simulateMove(s1, 'gold-0', -4);
  assert.ok(back && back.mode === 'back');
  if (back!.to.zone === 'track') assert.equal(back!.to.cell, (START_INDEX.gold + 6) % TRACK_LEN);
  assert.equal(back!.marbles.find((m) => m.id === 'gold-0')!.progress, 6);
  const s2 = buildMarbles({ 'gold-0': { zone: 'track', progress: 2 } });
  const wrap = simulateMove(s2, 'gold-0', -4);
  assert.ok(wrap);
  assert.equal(wrap!.marbles.find((m) => m.id === 'gold-0')!.progress, 74);
  assert.equal(wrap!.route.length, 4);
  const s3 = buildMarbles({ 'gold-0': { zone: 'safe', place: 3, slot: 0 } });
  assert.equal(simulateMove(s3, 'gold-0', -4), null, '4 cannot pull a marble out of safety');
  const s4 = buildMarbles({ 'gold-0': { zone: 'track', progress: 0 } });
  assert.equal(simulateMove(s4, 'gold-0', -4)!.marbles.find((m) => m.id === 'gold-0')!.progress, 72);
  const s5 = buildMarbles({
    'gold-0': { zone: 'track', progress: 8 },
    'gold-1': { zone: 'track', progress: 4 },
  });
  const landOwn = simulateMove(s5, 'gold-0', -4);
  assert.ok(landOwn, 'landing on own marble backwards is allowed');
  assert.equal(landOwn!.captured?.marbleId, 'gold-1');
  const s6 = buildMarbles({
    'gold-0': { zone: 'track', progress: 8 },
    'gold-1': { zone: 'track', progress: 7 },
  });
  assert.equal(simulateMove(s6, 'gold-0', -4), null, 'cannot pass own marble backwards');
  const st = testState({ marbles: s1, hands: { gold: ['4S'] } });
  const acts = cardActions(st, '4S');
  assert.equal(acts.length, 1);
  assert.equal(acts[0].kind, 'back');
});

test('numeric cards, Q=12, K=13 and Ace 1/11 move the right number of steps', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 5 } });
  for (const [card, steps] of [
    ['2S', [2]],
    ['3S', [3]],
    ['6S', [6]],
    ['8S', [8]],
    ['9S', [9]],
    ['10S', [10]],
    ['QS', [12]],
    ['KS', [13]],
    ['AS', [1, 11]],
  ] as [string, number[]][]) {
    const s = testState({ marbles, hands: { gold: [card] } });
    const walks = cardActions(s, card).filter((a) => a.kind === 'walk');
    const got = walks.map((a) => (a.kind === 'walk' ? a.steps : 0)).sort((x, y) => x - y);
    assert.deepEqual(got, steps, `${card} steps`);
  }
});

test('10 can force the next player to burn a card instead of moving', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 5 } });
  const s = testState({
    marbles,
    hands: { gold: ['10S', '2H'], red: ['KS', '3S', '4S'], blue: ['5S'], green: ['6S'] },
  });
  const acts = cardActions(s, '10S');
  assert.equal(acts.filter((a) => a.kind === 'walk').length, 1);
  const fb = acts.find((a) => a.kind === 'forceBurn');
  assert.ok(fb);
  const res = applyUnchecked(s, fb!);
  assert.ok(res.ok);
  if (!res.ok) return;
  assert.equal(res.state.turn, 'red');
  assert.equal(res.state.forceBurn, 'red');
  const redLegal = getLegalActions(res.state);
  assert.equal(redLegal.length, 3);
  assert.ok(redLegal.every((a) => a.kind === 'burn'));
  const burned = applyUnchecked(res.state, redLegal[0]);
  assert.ok(burned.ok);
  if (!burned.ok) return;
  assert.equal(burned.state.forceBurn, null);
  assert.equal(burned.state.players.red.hand.length, 2);
  assert.equal(burned.state.discard.filter((c) => c === '10S').length, 1);
  assert.equal(burned.state.turn, 'blue');
  assert.deepEqual(checkInvariants(burned.state), []);
});

test('10 cannot force a burn when the next player holds no cards (and empty seats are skipped)', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 5 } });
  const s = testState({
    marbles,
    hands: { gold: ['10S'], red: [], blue: ['5S'], green: ['6S'] },
  });
  const acts = cardActions(s, '10S');
  assert.ok(acts.every((a) => a.kind !== 'forceBurn'));
  const res = applyUnchecked(s, pick(acts, (a) => a.kind === 'walk'));
  assert.ok(res.ok);
  if (res.ok) {
    assert.equal(res.state.turn, 'blue', 'empty-handed red is skipped');
    assert.equal(res.state.forceBurn, null);
  }
});

test('7 moves 7 on one marble or splits across two of yours; order matters', () => {
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', progress: 10 },
    'gold-1': { zone: 'track', progress: 20 },
  });
  const s = testState({ marbles, hands: { gold: ['7S'], red: ['2S'] } });
  const acts = cardActions(s, '7S');
  const walks = acts.filter((a) => a.kind === 'walk');
  const splits = acts.filter((a) => a.kind === 'split');
  assert.equal(walks.length, 2);
  assert.equal(splits.length, 12, 'two marbles x 6 step splits');
  const split = pick(
    acts,
    (a) => a.kind === 'split' && a.parts[0].marbleId === 'gold-0' && a.parts[0].steps === 3,
  );
  const res = applyUnchecked(s, split);
  assert.ok(res.ok);
  if (!res.ok) return;
  assert.equal(res.state.marbles.find((m) => m.id === 'gold-0')!.progress, 13);
  assert.equal(res.state.marbles.find((m) => m.id === 'gold-1')!.progress, 24);
  assert.equal(res.events.filter((e) => e.type === 'MOVE').length, 2);

  const laneState = testState({
    marbles: buildMarbles({
      'gold-0': { zone: 'safe', place: 1, slot: 0 },
      'gold-1': { zone: 'track', progress: 71 },
    }),
    hands: { gold: ['7D'], red: ['2S'] },
  });
  const laneActs = cardActions(laneState, '7D').filter((a) => a.kind === 'split');
  const good = laneActs.find(
    (a) =>
      a.kind === 'split' &&
      a.parts[0].marbleId === 'gold-0' &&
      a.parts[0].steps === 2 &&
      a.parts[1].marbleId === 'gold-1' &&
      a.parts[1].steps === 5,
  );
  const bad = laneActs.find(
    (a) => a.kind === 'split' && a.parts[0].marbleId === 'gold-1' && a.parts[0].steps === 5,
  );
  assert.ok(good, 'safe marble moves first, then track marble enters place 1');
  assert.equal(bad, undefined, 'track marble cannot enter occupied place 1 first');
  const gr = applyUnchecked(laneState, good!);
  assert.ok(gr.ok);
  if (gr.ok) {
    const a = gr.state.marbles.find((m) => m.id === 'gold-0')!;
    const b = gr.state.marbles.find((m) => m.id === 'gold-1')!;
    assert.equal(a.progress, 78);
    assert.equal(b.progress, 76);
    assert.notEqual(a.slot, b.slot);
  }
});

test('split 7 resolves each part as a capture', () => {
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', cell: 10 },
    'gold-1': { zone: 'track', cell: 20 },
    'red-0': { zone: 'track', cell: 13 },
    'red-1': { zone: 'track', cell: 25 },
  });
  const s = testState({ marbles, hands: { gold: ['7C'], red: ['2S'] } });
  const combo = cardActions(s, '7C').find(
    (a) =>
      a.kind === 'split' &&
      a.parts[0].marbleId === 'gold-0' &&
      a.parts[0].steps === 3 &&
      a.parts[1].marbleId === 'gold-1' &&
      a.parts[1].steps === 4,
  );
  assert.ok(combo);
  const res = applyUnchecked(s, combo!);
  assert.ok(res.ok);
  if (!res.ok) return;
  const caps = res.events.filter((e) => e.type === 'CAPTURE');
  assert.equal(caps.length, 1, 'red-0 captured; red-1 is not reached by 4 steps');
  assert.equal(res.state.marbles.find((m) => m.id === 'red-0')!.zone, 'home');
  assert.equal(res.state.marbles.find((m) => m.id === 'red-1')!.zone, 'track');
});

test('Jack swaps with opponents only, never partner or protected marbles', () => {
  const c = 30;
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', cell: c },
    'red-0': { zone: 'track', cell: c + 20 },
    'green-0': { zone: 'track', cell: c + 40 },
    'blue-0': { zone: 'track', cell: c + 10 },
    'red-1': { zone: 'track', progress: 0 },
  });
  const s = testState({ marbles, hands: { gold: ['JS'], red: ['2S'] } });
  const swaps = cardActions(s, 'JS');
  assert.equal(swaps.length, 2, 'red-0 and green-0 only');
  assert.ok(swaps.every((a) => a.kind === 'swap'));
  assert.ok(!swaps.some((a) => a.kind === 'swap' && a.targetId === 'blue-0'), 'never partner');
  assert.ok(!swaps.some((a) => a.kind === 'swap' && a.targetId === 'red-1'), 'never a base-protected marble');
  const sw = pick(swaps, (a) => a.kind === 'swap' && a.targetId === 'red-0');
  const res = applyUnchecked(s, sw);
  assert.ok(res.ok);
  if (!res.ok) return;
  assert.equal(absCell(res.state.marbles.find((m) => m.id === 'gold-0')!), c + 20);
  assert.equal(absCell(res.state.marbles.find((m) => m.id === 'red-0')!), c);
  assert.ok(res.events.some((e) => e.type === 'SWAP'));
  assert.ok(res.events.every((e) => e.type !== 'CAPTURE'));
});

test('Jack cannot start from your own base marble or a wall-front marble', () => {
  const c = 30;
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', progress: 0 },
    'gold-1': { zone: 'track', cell: c + 1 },
    'gold-2': { zone: 'track', cell: c },
    'red-0': { zone: 'track', cell: c + 20 },
  });
  const s = testState({ marbles, hands: { gold: ['JH'], red: ['2S'] } });
  const swaps = cardActions(s, 'JH');
  assert.ok(swaps.every((a) => a.kind === 'swap' && a.marbleId !== 'gold-0'));
  assert.ok(swaps.every((a) => a.kind === 'swap' && a.marbleId !== 'gold-1'), 'gold-1 is wall front');
  assert.ok(swaps.some((a) => a.kind === 'swap' && a.marbleId === 'gold-2'));
});

test('5 moves any track marble, never a base-protected one, never delivers an opponent home', () => {
  const marbles = buildMarbles({
    'gold-0': { zone: 'track', progress: 0 },
    'gold-1': { zone: 'track', progress: 10 },
    'red-0': { zone: 'track', progress: 20 },
    'blue-0': { zone: 'track', progress: 74 },
    'red-1': { zone: 'track', progress: 74 },
  });
  const s = testState({ marbles, hands: { gold: ['5S'], red: ['2S'] } });
  const acts = cardActions(s, '5S');
  const ids = acts.map((a) => (a.kind === 'walk' ? a.marbleId : ''));
  assert.ok(ids.includes('gold-1'), 'own marble');
  assert.ok(ids.includes('red-0'), 'opponent marble');
  assert.ok(ids.includes('blue-0'), 'partner marble may enter its safe zone');
  assert.ok(!ids.includes('gold-0'), 'base-protected marble cannot be moved by a 5');
  assert.ok(!ids.includes('red-1'), 'cannot deliver an opponent marble into safety');
  const res = applyUnchecked(s, pick(acts, (a) => a.kind === 'walk' && a.marbleId === 'red-0'));
  assert.ok(res.ok);
  if (res.ok) {
    const r = res.state.marbles.find((m) => m.id === 'red-0')!;
    assert.equal(r.progress, 25);
    assert.equal(r.zone, 'track');
  }
});

test('burning: stuck at home burns the whole hand, stuck on track burns one card', () => {
  const homeOnly = testState({
    marbles: buildMarbles({ 'red-0': { zone: 'track', progress: 10 } }),
    hands: { gold: ['2S', '3H', '9D', 'JD', '6C'], blue: ['2H'] },
  });
  const legal = getLegalActions(homeOnly);
  assert.equal(legal.length, 1);
  assert.equal(legal[0].kind, 'burnAll');
  const res = applyUnchecked(homeOnly, legal[0]);
  assert.ok(res.ok);
  if (!res.ok) return;
  assert.equal(res.state.players.gold.hand.length, 0);
  assert.equal(res.state.discard.length, 5);
  assert.equal(res.state.turn, 'blue', 'red has no cards so blue is next');
  assert.ok(res.events.some((e) => e.type === 'BURNED' && e.reason === 'home'));
  assert.deepEqual(checkInvariants(res.state), []);

  const stuckNearEnd = testState({
    marbles: buildMarbles({ 'gold-0': { zone: 'safe', place: 3, slot: 0 } }),
    hands: { gold: ['2S', '9H'], blue: ['2H'] },
  });
  const legal2 = getLegalActions(stuckNearEnd);
  assert.equal(legal2.length, 2);
  assert.ok(legal2.every((a) => a.kind === 'burn'));
  const burned = applyUnchecked(stuckNearEnd, pick(legal2, (a) => a.kind === 'burn' && a.card === '9H'));
  assert.ok(burned.ok);
  if (burned.ok) {
    assert.deepEqual(burned.state.players.gold.hand, ['2S']);
    assert.ok(burned.events.some((e) => e.type === 'BURNED' && e.reason === 'stuck'));
    assert.equal(burned.state.marbles.find((m) => m.id === 'gold-0')!.progress, 78);
  }
});

test('forced burn takes precedence over available moves', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 10 } });
  const s = testState({
    marbles,
    turn: 'gold',
    forceBurn: 'gold',
    hands: { gold: ['2S', 'QH'], blue: ['2H'] },
  });
  const legal = getLegalActions(s);
  assert.equal(legal.length, 2);
  assert.ok(legal.every((a) => a.kind === 'burn'));
  const res = applyUnchecked(s, legal[0]);
  assert.ok(res.ok);
  if (res.ok) {
    assert.equal(res.state.forceBurn, null);
    assert.equal(res.state.marbles.find((m) => m.id === 'gold-0')!.progress, 10, 'no marble moved');
  }
});

test('turn passes to the next player with cards, skipping empty hands', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 10 } });
  const s = testState({
    marbles,
    hands: { gold: ['2S'], red: [], blue: ['3S'], green: ['4S'] },
  });
  const res = applyUnchecked(s, pick(getLegalActions(s), (a) => a.kind === 'walk'));
  assert.ok(res.ok);
  if (res.ok) {
    assert.equal(res.state.turn, 'blue');
    const tc = res.events.find((e) => e.type === 'TURN_CHANGED');
    assert.ok(tc && tc.type === 'TURN_CHANGED' && tc.player === 'blue');
  }
});

test('redeal: when all hands are empty, stock and discards are reshuffled and dealt 5 each', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 10 } });
  const s = testState({
    marbles,
    hands: { gold: ['2S'], red: [], blue: [], green: [] },
    discard: ['KS', 'QH', 'JD', '7C', '4D'],
    starter: 'gold',
  });
  const res = applyUnchecked(s, pick(getLegalActions(s), (a) => a.kind === 'walk'));
  assert.ok(res.ok);
  if (!res.ok) return;
  const n = res.state;
  assert.equal(n.dealNumber, 2);
  assert.equal(n.starter, 'red');
  assert.equal(n.turn, 'red');
  for (const t of ['gold', 'red', 'blue', 'green'] as const) assert.equal(n.players[t].hand.length, 5);
  assert.equal(n.stock.length, 32);
  assert.equal(n.discard.length, 0);
  assert.ok(res.events.some((e) => e.type === 'DEAL' && e.dealNumber === 2 && e.starter === 'red'));
  assert.deepEqual(checkInvariants(n), []);
  const all = [...n.stock, ...n.players.gold.hand, ...n.players.red.hand, ...n.players.blue.hand, ...n.players.green.hand];
  assert.ok(all.includes('KS'));
  assert.equal(new Set(all).size, 52);
});

test('winning: all 8 marbles of a side safe ends the game', () => {
  const marbles = buildMarbles({
    'gold-0': { zone: 'safe', place: 4, slot: 3 },
    'gold-1': { zone: 'safe', place: 3, slot: 2 },
    'gold-2': { zone: 'safe', place: 2, slot: 1 },
    'gold-3': { zone: 'track', progress: 75 },
    'blue-0': { zone: 'safe', place: 1, slot: 0 },
    'blue-1': { zone: 'safe', place: 2, slot: 1 },
    'blue-2': { zone: 'safe', place: 3, slot: 2 },
    'blue-3': { zone: 'safe', place: 4, slot: 3 },
  });
  const s = testState({ marbles, hands: { gold: ['AS'], red: ['2S'] } });
  const legal = getLegalActions(s);
  assert.equal(legal.length, 1, 'only the 1-step ace fits into place 1');
  const res = applyUnchecked(s, legal[0]);
  assert.ok(res.ok);
  if (!res.ok) return;
  assert.equal(res.state.phase, 'GAME_OVER');
  assert.equal(res.state.winner, 'gold');
  const types = res.events.map((e) => e.type);
  assert.ok(types.includes('SAFE'));
  assert.ok(types.includes('PLAYER_FINISHED'));
  assert.ok(types.includes('GAME_OVER'));
  const go = res.events.find((e) => e.type === 'GAME_OVER');
  assert.ok(go && go.type === 'GAME_OVER' && go.winner === 'gold' && go.winningTeam.includes('blue'));
  assert.equal(getLegalActions(res.state).length, 0);
  const enter = res.state.marbles.find((m) => m.id === 'gold-3')!;
  assert.equal(enter.progress, 76);
  assert.equal(enter.slot, 0);
  assert.deepEqual(checkInvariants(res.state), []);
});

test('finishing your own four makes you play your partner marbles, including entering them', () => {
  const marbles = buildMarbles({
    'gold-0': { zone: 'safe', place: 4, slot: 3 },
    'gold-1': { zone: 'safe', place: 3, slot: 2 },
    'gold-2': { zone: 'safe', place: 2, slot: 1 },
    'gold-3': { zone: 'track', progress: 75 },
    'blue-0': { zone: 'track', progress: 10 },
  });
  const s = testState({ marbles, hands: { gold: ['AS', '2D'], blue: ['6S'] } });
  const res = applyUnchecked(s, pick(getLegalActions(s), (a) => a.kind === 'walk' && a.card === 'AS'));
  assert.ok(res.ok);
  if (!res.ok) return;
  assert.ok(res.events.some((e) => e.type === 'PLAYER_FINISHED' && e.player === 'gold'));
  assert.equal(res.state.phase, 'AWAITING_ACTION');
  assert.equal(res.state.turn, 'blue');
  const blueMove = pick(getLegalActions(res.state), (a) => a.kind === 'walk');
  const after = applyUnchecked(res.state, blueMove);
  assert.ok(after.ok);
  if (!after.ok) return;
  assert.equal(after.state.turn, 'gold');
  const helperActs = getLegalActions(after.state);
  assert.equal(helperActs.length, 1);
  assert.ok(helperActs.some((a) => a.kind === 'walk' && a.marbleId === 'blue-0' && a.steps === 2));
  assert.equal(after.state.marbles.find((m) => m.id === 'blue-0')!.progress, 16);
  const helperState = testState({
    marbles: buildMarbles({
      'gold-0': { zone: 'safe', place: 4, slot: 3 },
      'gold-1': { zone: 'safe', place: 3, slot: 2 },
      'gold-2': { zone: 'safe', place: 2, slot: 1 },
      'gold-3': { zone: 'safe', place: 1, slot: 0 },
    }),
    turn: 'gold',
    hands: { gold: ['KH'], red: ['2S', '3S', '4S', '5S', '6S'], blue: ['2H'], green: ['3H'] },
  });
  const enters = getLegalActions(helperState).filter((a) => a.kind === 'enter');
  assert.equal(enters.length, 4);
  assert.ok(enters.every((a) => a.marbleId.startsWith('blue-')));
});

test('applyAction validates against the legal action list and rejects replays', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 10 } });
  const s = testState({ marbles, hands: { gold: ['2S', '3H'], blue: ['2H'] } });
  const legal = getLegalActions(s);
  const bad = { kind: 'walk', player: 'gold', card: '2S', marbleId: 'gold-1', steps: 2 } as LegalAction;
  assert.equal(applyAction(s, bad).ok, false, 'home marble cannot walk');
  const wrongSteps = { kind: 'walk', player: 'gold', card: '2S', marbleId: 'gold-0', steps: 5 } as LegalAction;
  assert.equal(applyAction(s, wrongSteps).ok, false, 'step count must match the card');
  const wrongCard = { kind: 'walk', player: 'gold', card: '8S', marbleId: 'gold-0', steps: 2 } as LegalAction;
  assert.equal(applyAction(s, wrongCard).ok, false, 'card must be in hand');
  const good = pick(legal, (a) => a.kind === 'walk' && a.card === '2S');
  const res = applyAction(s, good);
  assert.ok(res.ok);
  if (res.ok) {
    assert.equal(applyAction(res.state, good).ok, false, 'same action cannot fire twice');
    assert.equal(res.state.players.gold.hand.length, 1);
    assert.equal(res.state.discard.length, 1);
  }
  assert.equal(applyUnchecked(s, bad).ok, false, 'home marble cannot walk even unchecked');
});

test('actionKey is unique across a full legal action set', () => {
  const s = testState({
    marbles: buildMarbles({
      'gold-0': { zone: 'track', progress: 10 },
      'gold-1': { zone: 'track', progress: 20 },
      'red-0': { zone: 'track', progress: 30 },
    }),
    hands: { gold: ['7S', 'JS', '4H'], red: ['2S'] },
  });
  const all = getLegalActions(s);
  const keys = all.map(actionKey);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(actionsFor(all, '7S').some((a) => a.kind === 'split'));
  assert.ok(actionsFor(all, 'JS').length > 0);
});

test('protection ends once a marble leaves its base', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 1 } });
  const prot = computeProtections(marbles);
  assert.equal(prot.base.size, 0);
  assert.equal(prot.wall.size, 0);
});

test('base marble is also the front of a wall when a marble is right behind it', () => {
  const start = START_INDEX.red;
  const marbles = buildMarbles({
    'red-0': { zone: 'track', progress: 0 },
    'gold-0': { zone: 'track', cell: (start - 1 + TRACK_LEN) % TRACK_LEN },
  });
  const prot = computeProtections(marbles);
  assert.ok(prot.base.has('red-0'));
  assert.ok(prot.wall.has('red-0'));
  assert.ok(!prot.wall.has('gold-0'));
  assert.equal(simulateMove(marbles, 'gold-0', 1), null, 'cannot land on protected base marble');
});

test('safe-lane moves step through every lane hole in order', () => {
  const marbles = buildMarbles({ 'gold-0': { zone: 'track', progress: 74 } });
  const out = simulateMove(marbles, 'gold-0', 5);
  assert.ok(out);
  assert.equal(out!.route.length, 5);
  assert.equal(out!.route[0].zone, 'track');
  assert.deepEqual(
    out!.route.slice(1).map((sp) => (sp.zone === 'safe' ? sp.place : 0)),
    [1, 2, 3, 4],
  );
  const lane = buildMarbles({ 'gold-0': { zone: 'safe', place: 1, slot: 0 } });
  const adv = simulateMove(lane, 'gold-0', 3);
  assert.ok(adv);
  assert.equal(adv!.route.length, 3);
  assert.deepEqual(
    adv!.route.map((sp) => (sp.zone === 'safe' ? sp.place : 0)),
    [2, 3, 4],
  );
});
