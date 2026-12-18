import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { BotProfileId } from '../bots';
import { formatReport, playAutomatedGame, runSimulations } from '../simulate';

test('bot-vs-bot simulations finish cleanly with no invariant violations', () => {
  const seeds = [1, 2, 3, 5];
  for (const seed of seeds) {
    const summary = playAutomatedGame(seed, { maxTurns: 6000, maxDeals: 80 });
    assert.deepEqual(summary.problems, [], `seed ${seed}: ${summary.problems.join(' | ')}`);
    assert.ok(summary.winner === 'gold' || summary.winner === 'red', `seed ${seed} produced a winner`);
    assert.ok(summary.turns > 30 && summary.turns < 6000);
    const [g, r] = summary.safeWon;
    assert.equal(summary.winner === 'gold' ? g : r, 8, 'winning side has all 8 marbles safe');
  }
});

test('every bot profile can play the human seat through a full game', () => {
  const profiles: BotProfileId[] = ['aggressive', 'defensive', 'balanced', 'risky', 'strategic'];
  profiles.forEach((profile, i) => {
    const summary = playAutomatedGame(100 + i * 131, { humanProfile: profile, maxTurns: 6000, maxDeals: 80 });
    assert.deepEqual(summary.problems, [], `${profile}: ${summary.problems.join(' | ')}`);
    assert.ok(summary.winner);
  });
});

test('runSimulations returns summaries and a readable report', () => {
  const { summaries, failures } = runSimulations(3, 31);
  assert.equal(summaries.length, 3);
  assert.equal(failures, 0);
  const report = formatReport(summaries);
  assert.match(report, /games: 3\s+clean: 3/);
});
