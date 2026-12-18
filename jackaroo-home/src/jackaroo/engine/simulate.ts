import { SIDE_OF, TURN_ORDER, type Team } from './board';
import { BOT_PROFILES, botProfileFor, botThinkMs, chooseBotAction, type BotProfileId } from './bots';
import { makeRng } from './cards';
import { applyUnchecked, checkInvariants, createGame, safeCount } from './game';
import { getLegalActions } from './moves';
import type { ActionKind, GameState } from './types';

const PROFILE_CYCLE: BotProfileId[] = ['balanced', 'strategic', 'aggressive', 'defensive', 'risky'];

export type GameSummary = {
  seed: number;
  winner: 'gold' | 'red' | null;
  turns: number;
  deals: number;
  captures: number;
  splitMoves: number;
  swaps: number;
  forceBurns: number;
  stuckBurns: number;
  homeBurns: number;
  safeWon: [number, number];
  problems: string[];
  avgThink: number;
};

export function playAutomatedGame(
  seed: number,
  opts: { humanProfile?: BotProfileId; maxTurns?: number; maxDeals?: number } = {},
): GameSummary {
  const maxTurns = opts.maxTurns ?? 6000;
  const maxDeals = opts.maxDeals ?? 60;
  let state: GameState = createGame({ seed, starter: 'gold' });
  const rng = makeRng(seed ^ 0x9e3779b9);
  const next = () => rng.next();
  const humanProfile = opts.humanProfile ?? PROFILE_CYCLE[seed % PROFILE_CYCLE.length];
  const problems: string[] = [];
  const counts = { captures: 0, splitMoves: 0, swaps: 0, forceBurns: 0, stuckBurns: 0, homeBurns: 0 };
  let think = 0;
  let thinkN = 0;

  while (state.phase === 'AWAITING_ACTION' && state.turnCount < maxTurns) {
    const inv = checkInvariants(state);
    if (inv.length) {
      problems.push(`turn ${state.turnCount}: ${inv.join('; ')}`);
      break;
    }
    if (state.dealNumber > maxDeals) break;
    const legal = getLegalActions(state);
    if (!legal.length) {
      problems.push(`turn ${state.turnCount}: no legal actions for ${state.turn}`);
      break;
    }
    const profileId: BotProfileId = state.turn === 'gold' ? humanProfile : botProfileFor(state.turn);
    const profile = BOT_PROFILES[profileId];
    think += botThinkMs(profileId, next);
    thinkN += 1;
    const choice = chooseBotAction(state, profileId, next);
    if (!choice) {
      problems.push(`turn ${state.turnCount}: bot returned no choice`);
      break;
    }
    const res = applyUnchecked(state, choice.action);
    if (!res.ok) {
      problems.push(`turn ${state.turnCount}: rejected bot action: ${res.error}`);
      break;
    }
    for (const e of res.events) {
      if (e.type === 'CAPTURE') counts.captures += 1;
      else if (e.type === 'BURNED') {
        if (e.reason === 'forced') counts.forceBurns += 1;
        else if (e.reason === 'stuck') counts.stuckBurns += 1;
        else counts.homeBurns += 1;
      }
    }
    const k: ActionKind = choice.action.kind;
    if (k === 'split') counts.splitMoves += 1;
    if (k === 'swap') counts.swaps += 1;
    void profile;
    state = res.state;
  }

  const finalInv = checkInvariants(state);
  if (finalInv.length) problems.push(`final: ${finalInv.join('; ')}`);
  if (state.phase !== 'GAME_OVER') problems.push(`game did not finish in ${state.turnCount} turns / ${state.dealNumber} deals`);
  const safeGold = TURN_ORDER.filter((p) => SIDE_OF[p] === 'gold').reduce((acc, p) => acc + safeCount(state.marbles, p), 0);
  const safeRed = TURN_ORDER.filter((p) => SIDE_OF[p] === 'red').reduce((acc, p) => acc + safeCount(state.marbles, p), 0);

  return {
    seed,
    winner: state.winner,
    turns: state.turnCount,
    deals: state.dealNumber,
    captures: counts.captures,
    splitMoves: counts.splitMoves,
    swaps: counts.swaps,
    forceBurns: counts.forceBurns,
    stuckBurns: counts.stuckBurns,
    homeBurns: counts.homeBurns,
    safeWon: [safeGold, safeRed],
    problems,
    avgThink: thinkN ? Math.round(think / thinkN) : 0,
  };
}

export function runSimulations(count: number, seed0 = 1): { summaries: GameSummary[]; failures: number } {
  const summaries: GameSummary[] = [];
  for (let i = 0; i < count; i += 1) summaries.push(playAutomatedGame(seed0 + i * 7919));
  const failures = summaries.filter((s) => s.problems.length > 0).length;
  return { summaries, failures };
}

export function formatReport(summaries: GameSummary[]): string {
  const n = summaries.length;
  const ok = summaries.filter((s) => s.problems.length === 0);
  const sideWins: Record<Team | 'none', number> = { gold: 0, blue: 0, red: 0, green: 0, none: 0 };
  for (const s of summaries) sideWins[s.winner ?? 'none'] += 1;
  const avg = (arr: number[]) => (arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : '0');
  const lines = [
    `games: ${n}  clean: ${ok.length}  with problems: ${n - ok.length}`,
    `winner gold-side: ${sideWins.gold}  red-side: ${sideWins.red}  unfinished: ${sideWins.none}`,
    `turns avg ${avg(summaries.map((s) => s.turns))}  min ${Math.min(...summaries.map((s) => s.turns))}  max ${Math.max(...summaries.map((s) => s.turns))}`,
    `deals avg ${avg(summaries.map((s) => s.deals))}`,
    `captures/game ${avg(summaries.map((s) => s.captures))}  splits ${avg(summaries.map((s) => s.splitMoves))}  swaps ${avg(summaries.map((s) => s.swaps))}  force-burns ${avg(summaries.map((s) => s.forceBurns))}  stuck-burns ${avg(summaries.map((s) => s.stuckBurns))}  home-burns ${avg(summaries.map((s) => s.homeBurns))}`,
    `avg bot think ${avg(summaries.map((s) => s.avgThink))} ms`,
  ];
  const bad = summaries.filter((s) => s.problems.length > 0);
  for (const b of bad.slice(0, 10)) lines.push(`  seed ${b.seed}: ${b.problems.join(' | ')}`);
  return lines.join('\n');
}

const isMain = typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module;
if (isMain) {
  const arg = Number(process.argv[2] ?? 40);
  const count = Number.isFinite(arg) && arg > 0 ? arg : 40;
  const { summaries, failures } = runSimulations(count, 1);
  console.log(formatReport(summaries));
  if (failures > 0) process.exitCode = 1;
}
