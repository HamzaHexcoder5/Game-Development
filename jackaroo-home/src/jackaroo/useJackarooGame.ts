import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  botProfileFor,
  botThinkMs,
  chooseBotAction,
} from './engine/bots';
import { makeRng, randomSeed } from './engine/cards';
import { PARTNER, SIDE_OF, START_INDEX, TRACK_LEN, type Team } from './engine/board';
import { applyAction, applyUnchecked, createGame, safeCount } from './engine/game';
import { actionKey, controlledOwner, getLegalActions, isFinished } from './engine/moves';
import { RULESET } from './engine/rules';
import type { GameEvent, GameState, LegalAction, Marble, Spot } from './engine/types';
import { PLAYERS } from './data';
import { DEBUG_ENABLED, logAction, logTurnStart } from './debug';
import { GRIEF_TOTAL_MS, GLORY_TOTAL_MS, INTRO_TOTAL_MS } from './CinematicPanels';
import {
  buildUiModel,
  EMPTY_SELECTION,
  illegalReason,
  type BurnMode,
  type ChipId,
  type Selection,
  type UiDest,
  type UiHighlight,
  type UiHint,
  type UiRoute,
} from './uiModel';
import { spotWorld, toVisualMarbles, type BoardFxItem, type RunnerKind, type RunnerMove, type VisualMarble } from './view';

export type SfxCue =
  | 'deal'
  | 'select'
  | 'play'
  | 'enter'
  | 'step'
  | 'land'
  | 'capture'
  | 'swap'
  | 'special'
  | 'safe'
  | 'home'
  | 'burn'
  | 'invalid'
  | 'turn'
  | 'victory'
  | 'defeat';

export type NoticeTone = 'info' | 'good' | 'warn' | 'danger';

export type CinematicPayload =
  | { kind: 'glory'; captor: Team; victim: Team; message: string }
  | { kind: 'grief'; player: Team; message: string };

export type GameCallbacks = {
  notice: (text: string, tone?: NoticeTone) => void;
  sound: (cue: SfxCue, arg?: number) => void;
  bubble: (team: Team, payload: { emoji?: string; text?: string; gift?: boolean }, ttl?: number) => void;
  cinematic: (payload: CinematicPayload) => void;
};

export type UiPhase = 'dealing' | 'idle' | 'animating' | 'gameover';

export type PlayedCardState = { id: number; card: string; team: Team; burned?: boolean };

export type GameHint = UiHint & { cardIndex: number | null };

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const cloneMarbles = (marbles: Marble[]): Marble[] => marbles.map((m) => ({ ...m }));

function applySpot(m: Marble, spot: Spot): Marble {
  if (spot.zone === 'track') {
    return {
      ...m,
      zone: 'track',
      progress: (spot.cell - START_INDEX[m.owner] + TRACK_LEN) % TRACK_LEN,
      slot: -1,
    };
  }
  if (spot.zone === 'safe') {
    return { ...m, zone: 'safe', progress: 76 + spot.place - 1, slot: spot.slot };
  }
  return { ...m, zone: 'home', progress: -1, slot: spot.slot };
}

export function useJackarooGame(cb: GameCallbacks, paused: boolean) {
  const cbRef = useRef(cb);
  const pausedRef = useRef(paused);
  useEffect(() => {
    cbRef.current = cb;
  }, [cb]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const [state, setState] = useState<GameState>(() => createGame({ starter: 'gold' }));
  const stateRef = useRef(state);
  const [renderMarbles, setRenderMarbles] = useState<Marble[]>(() => cloneMarbles(state.marbles));
  const [moves, setMoves] = useState<Record<string, RunnerMove>>({});
  const [playedCard, setPlayedCard] = useState<PlayedCardState | null>(null);
  const [fx, setFx] = useState<BoardFxItem[]>([]);
  const [selection, setSelection] = useState<Selection>(EMPTY_SELECTION);
  const selectionRef = useRef(selection);
  useEffect(() => {
    selectionRef.current = selection;
  }, [selection]);
  const [uiPhase, setUiPhase] = useState<UiPhase>('dealing');
  const uiPhaseRef = useRef<UiPhase>('dealing');
  const [timeLeft, setTimeLeft] = useState<number>(RULESET.turnSeconds);
  const [rejectShake, setRejectShake] = useState<{ card: number; nonce: number } | null>(null);
  const [deckShuffleNonce, setDeckShuffleNonce] = useState(0);
  const [dealNonce, setDealNonce] = useState(1);
  const [thinkingTeam, setThinkingTeam] = useState<Team | null>(null);
  const [stats, setStats] = useState({ capturesGold: 0, capturesRed: 0 });
  const statsRef = useRef(stats);

  const runIdRef = useRef(0);
  const nonceRef = useRef(1000);
  const playedIdRef = useRef(0);
  const fxIdRef = useRef(0);
  const shakeRef = useRef(0);
  const pendingDoneRef = useRef<Map<number, () => void>>(new Map());
  const resolvingRef = useRef(false);
  const fxTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const lastCineRef = useRef<CinematicPayload | null>(null);
  const resolveRef = useRef<(action: LegalAction) => Promise<void>>(async () => undefined);
  const driveRef = useRef<(runId: number) => void>(() => undefined);

  const setPhase = useCallback((p: UiPhase) => {
    uiPhaseRef.current = p;
    setUiPhase(p);
  }, []);

  const handleMovesDone = useCallback((nonce: number) => {
    const done = pendingDoneRef.current.get(nonce);
    if (done) {
      pendingDoneRef.current.delete(nonce);
      done();
    }
  }, []);

  const showPlayed = useCallback((team: Team, card: string, burned = false) => {
    playedIdRef.current += 1;
    setPlayedCard({ id: playedIdRef.current, card, team, burned });
  }, []);

  const pushFx = useCallback((kind: BoardFxItem['kind'], x: number, y: number, label?: string) => {
    fxIdRef.current += 1;
    const id = fxIdRef.current;
    setFx((prev) => [...prev, { id, kind, x, y, label }]);
    const timer = setTimeout(() => {
      fxTimersRef.current.delete(timer);
      setFx((prev) => prev.filter((f) => f.id !== id));
    }, 1300);
    fxTimersRef.current.add(timer);
  }, []);

  const launchRunner = useCallback(
    (entries: { id: string; from: [number, number]; path: [number, number][] }[], kind: RunnerKind) => {
      const nonce = nonceRef.current + 1;
      nonceRef.current = nonce;
      const map: Record<string, RunnerMove> = {};
      for (const e of entries) {
        map[e.id] = { nonce, from: e.from, path: e.path.length ? e.path : [e.from], kind };
      }
      return new Promise<void>((resolve) => {
        const watchdog = setTimeout(() => {
          if (pendingDoneRef.current.has(nonce)) {
            pendingDoneRef.current.delete(nonce);
            resolve();
          }
        }, 6500);
        pendingDoneRef.current.set(nonce, () => {
          clearTimeout(watchdog);
          resolve();
        });
        setMoves(map);
      });
    },
    [],
  );

  const fireCinematic = useCallback((payload: CinematicPayload) => {
    lastCineRef.current = payload;
    cbRef.current.cinematic(payload);
  }, []);

  const animateTimeline = useCallback(
    async (prevMarbles: Marble[], next: GameState, events: GameEvent[], runId: number) => {
      let work = cloneMarbles(prevMarbles);
      const stale = () => runIdRef.current !== runId;
      const commit = () => setRenderMarbles(cloneMarbles(work));

      for (const ev of events) {
        if (stale()) return;
        if (ev.type === 'CARD_PLAYED') {
          showPlayed(ev.player, ev.card, false);
          cbRef.current.sound('play');
          await sleep(220);
        } else if (ev.type === 'MOVE') {
          const fromW = spotWorld(ev.from);
          const pathW = ev.route.map((s) => spotWorld(s));
          if (ev.mode === 'enter') cbRef.current.sound('enter');
          await launchRunner([{ id: ev.marbleId, from: fromW, path: pathW }], ev.mode);
          if (stale()) return;
          const i = work.findIndex((m) => m.id === ev.marbleId);
          if (i >= 0) work[i] = applySpot(work[i], ev.to);
          commit();
          if (ev.mode !== 'enter') cbRef.current.sound('land');
          await sleep(30);
        } else if (ev.type === 'CAPTURE') {
          const at = spotWorld(ev.from);
          pushFx('capture', at[0], at[1], 'CAPTURED');
          cbRef.current.sound('capture');
          const byGold = SIDE_OF[ev.by] === 'gold';
          const victimGold = SIDE_OF[ev.owner] === 'gold';
          let hold = 150;
          if (byGold && !victimGold) {
            const msg =
              ev.by === 'gold'
                ? `You captured ${PLAYERS[ev.owner].short}’s marble`
                : `${PLAYERS[ev.by].short} captured ${PLAYERS[ev.owner].short}’s marble`;
            fireCinematic({ kind: 'glory', captor: ev.by, victim: ev.owner, message: msg });
            hold = Math.max(150, GLORY_TOTAL_MS - 330);
          } else if (victimGold) {
            const msg =
              ev.owner === 'gold'
                ? 'Your marble was sent back to home'
                : `${PLAYERS[ev.owner].short}’s marble was sent back to home`;
            fireCinematic({ kind: 'grief', player: ev.owner, message: msg });
            hold = Math.max(150, GRIEF_TOTAL_MS - 330);
          }
          const i = work.findIndex((m) => m.id === ev.marbleId);
          if (i >= 0) work[i] = applySpot(work[i], ev.to);
          await launchRunner([{ id: ev.marbleId, from: at, path: [spotWorld(ev.to)] }], 'capture');
          if (stale()) return;
          commit();
          if (ev.owner !== 'gold' && Math.random() < 0.5) {
            cbRef.current.bubble(ev.owner, { emoji: PARTNER[ev.by] === ev.owner ? '😩' : '😤' }, 2300);
          } else if (ev.by !== 'gold' && Math.random() < 0.3) {
            cbRef.current.bubble(ev.by, { emoji: '😎' }, 2100);
          }
          await sleep(hold);
        } else if (ev.type === 'SWAP') {
          const aFrom = spotWorld(ev.a.from);
          const aTo = spotWorld(ev.a.to);
          const bFrom = spotWorld(ev.b.from);
          const bTo = spotWorld(ev.b.to);
          pushFx('swap', (aFrom[0] + bFrom[0]) / 2, (aFrom[1] + bFrom[1]) / 2, 'SWAP');
          cbRef.current.sound('swap');
          await launchRunner(
            [
              { id: ev.a.marbleId, from: aFrom, path: [aTo] },
              { id: ev.b.marbleId, from: bFrom, path: [bTo] },
            ],
            'swap',
          );
          if (stale()) return;
          work = work.map((m) =>
            m.id === ev.a.marbleId
              ? applySpot(m, ev.a.to)
              : m.id === ev.b.marbleId
                ? applySpot(m, ev.b.to)
                : m,
          );
          commit();
          await sleep(60);
        } else if (ev.type === 'SAFE') {
          const at = spotWorld({ zone: 'safe', owner: ev.owner, place: ev.place, slot: ev.slot });
          const isHome = ev.place === 4;
          pushFx(isHome ? 'home' : 'safe', at[0], at[1], isHome ? 'HOME!' : 'SAFE');
          cbRef.current.sound(isHome ? 'home' : 'safe');
          if (isHome) {
            if (ev.owner === 'gold') cbRef.current.notice('Your marble reached home!', 'good');
            else if (ev.owner === 'blue') cbRef.current.notice('Tareq’s marble reached home', 'good');
            else cbRef.current.notice(`${PLAYERS[ev.owner].short}’s marble reached home`, 'info');
            await sleep(430);
          } else {
            await sleep(160);
          }
        } else if (ev.type === 'PLAYER_FINISHED') {
          if (ev.player === 'gold') {
            cbRef.current.notice(`All four home! You now play ${PLAYERS[PARTNER.gold].short}’s marbles`, 'good');
          } else {
            cbRef.current.notice(`${PLAYERS[ev.player].short} is home — now helping ${PLAYERS[PARTNER[ev.player]].short}`, 'info');
          }
          cbRef.current.sound('special');
          await sleep(430);
        } else if (ev.type === 'FORCED_BURN') {
          if (ev.victim === 'gold') {
            cbRef.current.notice(`${PLAYERS[ev.by].short}’s 10 — you must burn a card`, 'warn');
          } else if (ev.by === 'gold') {
            cbRef.current.notice(`Ten of power — ${PLAYERS[ev.victim].short} must burn a card`, 'good');
          }
          await sleep(130);
        } else if (ev.type === 'BURNED') {
          const card = ev.cards[0];
          if (card) showPlayed(ev.player, card, true);
          if (ev.reason === 'home') {
            cbRef.current.notice(
              ev.player === 'gold' ? 'No Ace or King — your hand is burned' : `${PLAYERS[ev.player].short} has no way out — hand burned`,
              ev.player === 'gold' ? 'warn' : 'info',
            );
          } else if (ev.reason === 'forced') {
            cbRef.current.notice(
              ev.player === 'gold' ? 'Forced burn — card lost' : `${PLAYERS[ev.player].short} was forced to burn a card`,
              ev.player === 'gold' ? 'warn' : 'info',
            );
          } else {
            cbRef.current.notice(
              ev.player === 'gold' ? 'No legal move — burned a card' : `${PLAYERS[ev.player].short} had no move — burned a card`,
              'info',
            );
          }
          cbRef.current.sound('burn');
          await sleep(ev.reason === 'home' ? 460 : 380);
        } else if (ev.type === 'DEAL') {
          cbRef.current.sound('deal');
          cbRef.current.notice(`Cards reshuffled · new deal — ${PLAYERS[ev.starter].short} starts`, 'info');
          await sleep(760);
        }
      }
      if (stale()) return;
      work = cloneMarbles(next.marbles);
      commit();
      setMoves({});
    },
    [fireCinematic, launchRunner, pushFx, showPlayed],
  );

  const drive = useCallback((runId: number) => {
    if (runIdRef.current !== runId) return;
    const st = stateRef.current;
    if (st.phase !== 'AWAITING_ACTION') return;
    logTurnStart(st);
    if (st.turn === 'gold') {
      setTimeLeft(RULESET.turnSeconds);
      setThinkingTeam(null);
      cbRef.current.sound('turn');
      return;
    }
    const team = st.turn;
    const profileId = botProfileFor(team);
    const think = botThinkMs(profileId, Math.random);
    setThinkingTeam(team);
    const rng = makeRng((Math.random() * 0xffffffff) >>> 0);
    void (async () => {
      await sleep(think);
      if (runIdRef.current !== runId) return;
      while (pausedRef.current && runIdRef.current === runId) {
        await sleep(160);
      }
      if (runIdRef.current !== runId) return;
      const choice = chooseBotAction(stateRef.current, profileId, rng.next);
      if (!choice) {
        setThinkingTeam(null);
        return;
      }
      await resolveRef.current(choice.action);
    })();
  }, []);
  useEffect(() => {
    driveRef.current = drive;
  }, [drive]);

  const resolveAction = useCallback(
    async (action: LegalAction) => {
      const prev = stateRef.current;
      const runId = runIdRef.current;
      if (prev.phase !== 'AWAITING_ACTION' || resolvingRef.current) return;
      resolvingRef.current = true;
      const res = applyAction(prev, action);
      if (!res.ok) {
        resolvingRef.current = false;
        cbRef.current.sound('invalid');
        cbRef.current.notice('That move isn’t allowed', 'warn');
        return;
      }
      logAction(prev, action, res.events);
      let cg = statsRef.current.capturesGold;
      let cr = statsRef.current.capturesRed;
      for (const e of res.events) {
        if (e.type === 'CAPTURE') {
          if (SIDE_OF[e.by] === 'gold') cg += 1;
          else cr += 1;
        }
      }
      if (cg !== statsRef.current.capturesGold || cr !== statsRef.current.capturesRed) {
        statsRef.current = { capturesGold: cg, capturesRed: cr };
        setStats(statsRef.current);
      }
      stateRef.current = res.state;
      setState(res.state);
      selectionRef.current = EMPTY_SELECTION;
      setSelection(EMPTY_SELECTION);
      setThinkingTeam(null);
      setPhase('animating');
      if (res.events.some((e) => e.type === 'DEAL')) {
        setDeckShuffleNonce((n) => n + 1);
        setDealNonce((n) => n + 1);
      }
      await animateTimeline(prev.marbles, res.state, res.events, runId);
      if (runIdRef.current !== runId) return;
      resolvingRef.current = false;
      setMoves({});
      setRenderMarbles(cloneMarbles(res.state.marbles));
      if (res.state.phase === 'GAME_OVER') {
        setPhase('gameover');
        setThinkingTeam(null);
        cbRef.current.sound(res.state.winner === 'gold' ? 'victory' : 'defeat');
        pushFx('win', 0.5, 0.5, '');
        return;
      }
      setPhase('idle');
      driveRef.current(runId);
    },
    [animateTimeline, pushFx, setPhase],
  );
  useEffect(() => {
    resolveRef.current = resolveAction;
  }, [resolveAction]);

  const newGame = useCallback(() => {
    runIdRef.current += 1;
    const runId = runIdRef.current;
    resolvingRef.current = false;
    pendingDoneRef.current.clear();
    const fresh = createGame({ starter: 'gold', seed: randomSeed() });
    stateRef.current = fresh;
    setState(fresh);
    setRenderMarbles(cloneMarbles(fresh.marbles));
    setMoves({});
    setPlayedCard(null);
    setFx([]);
    selectionRef.current = EMPTY_SELECTION;
    setSelection(EMPTY_SELECTION);
    setThinkingTeam(null);
    setRejectShake(null);
    setTimeLeft(RULESET.turnSeconds);
    statsRef.current = { capturesGold: 0, capturesRed: 0 };
    setStats(statsRef.current);
    setDeckShuffleNonce((n) => n + 1);
    setDealNonce((n) => n + 1);
    setPhase('dealing');
    void (async () => {
      cbRef.current.sound('deal');
      await sleep(INTRO_TOTAL_MS);
      if (runIdRef.current !== runId) return;
      setPhase('idle');
      driveRef.current(runId);
    })();
  }, [setPhase]);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const runId = runIdRef.current;
      cbRef.current.sound('deal');
      await sleep(INTRO_TOTAL_MS);
      if (!mounted || runIdRef.current !== runId) return;
      setPhase('idle');
      driveRef.current(runId);
    })();
    const pending = pendingDoneRef.current;
    const timers = fxTimersRef.current;
    return () => {
      mounted = false;
      runIdRef.current += 1;
      pending.clear();
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, [setPhase]);

  const hand = state.players.gold.hand;
  const interactive = state.turn === 'gold' && uiPhase === 'idle' && !paused;
  const interactiveRef = useRef(interactive);
  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  const legal = useMemo(
    () => (state.turn === 'gold' && uiPhase === 'idle' ? getLegalActions(state) : []),
    [state, uiPhase],
  );

  const burnMode: BurnMode = useMemo(() => {
    if (!legal.length) return 'none';
    if (legal.every((a) => a.kind === 'burnAll')) return 'all';
    if (legal.every((a) => a.kind === 'burn')) return state.forceBurn === 'gold' ? 'forced' : 'stuck';
    return 'none';
  }, [legal, state.forceBurn]);

  const playableByCard = useMemo(() => {
    const map: Record<number, LegalAction[]> = {};
    if (legal.length && burnMode === 'none') {
      hand.forEach((card, i) => {
        const list = legal.filter((a) => a.card === card);
        if (list.length) map[i] = list;
      });
    }
    return map;
  }, [legal, hand, burnMode]);

  const controller = useMemo(() => controlledOwner(state, 'gold'), [state]);

  const ui = useMemo(
    () => buildUiModel({ state, legal, burnMode, selection, controller, hand }),
    [state, legal, burnMode, selection, controller, hand],
  );

  useEffect(() => {
    if (state.turn !== 'gold' || uiPhase !== 'idle' || paused) return undefined;
    if (burnMode !== 'all') return undefined;
    const t = setTimeout(() => {
      if (stateRef.current.turn !== 'gold' || uiPhaseRef.current !== 'idle') return;
      const now = getLegalActions(stateRef.current);
      if (now.length === 1 && now[0].kind === 'burnAll') {
        void resolveRef.current(now[0]);
      }
    }, 1100);
    return () => clearTimeout(t);
  }, [state.turn, uiPhase, paused, burnMode]);

  useEffect(() => {
    if (state.turn !== 'gold' || uiPhase !== 'idle' || paused) return undefined;
    if (timeLeft <= 0) {
      const t = setTimeout(() => {
        if (stateRef.current.turn !== 'gold' || uiPhaseRef.current !== 'idle') return;
        const rng = makeRng((Math.random() * 0xffffffff) >>> 0);
        const choice = chooseBotAction(stateRef.current, 'balanced', rng.next);
        if (!choice) return;
        const kind = choice.action.kind;
        if (kind !== 'burn' && kind !== 'burnAll') {
          cbRef.current.notice('Time’s up — auto-played your best move', 'warn');
        }
        void resolveRef.current(choice.action);
      }, 280);
      return () => clearTimeout(t);
    }
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [state.turn, uiPhase, paused, timeLeft, dealNonce]);

  const applySplitStep = useCallback((m1: string, steps: number) => {
    const sel = selectionRef.current;
    if (sel.card === null) return;
    const card = stateRef.current.players.gold.hand[sel.card];
    if (!card) return;
    const splits = getLegalActions(stateRef.current).filter(
      (a) => a.card === card && a.kind === 'split',
    );
    const matches = splits.filter(
      (a) => a.kind === 'split' && a.parts[0].marbleId === m1 && a.parts[0].steps === steps,
    );
    if (!matches.length) return;
    if (matches.length === 1) {
      cbRef.current.sound('select');
      void resolveRef.current(matches[0]);
      return;
    }
    cbRef.current.sound('select');
    const nextSel: Selection = { ...sel, marbleId: m1, splitSteps: steps, targetId: null };
    selectionRef.current = nextSel;
    setSelection(nextSel);
  }, []);

  const onCardPress = useCallback((index: number) => {
    const st = stateRef.current;
    if (st.turn !== 'gold') {
      if (uiPhaseRef.current !== 'gameover') {
        cbRef.current.notice(`${PLAYERS[st.turn].short} is playing — hold on`, 'info');
      }
      return;
    }
    if (uiPhaseRef.current !== 'idle' || pausedRef.current) return;
    const legalNow = getLegalActions(st);
    if (!legalNow.length) return;
    const handNow = st.players.gold.hand;
    const card = handNow[index];
    if (!card) return;
    if (legalNow.every((a) => a.kind === 'burnAll')) return;
    if (legalNow.every((a) => a.kind === 'burn')) {
      const act = legalNow.find((a) => a.card === card);
      if (act) {
        cbRef.current.sound('select');
        void resolveRef.current(act);
      }
      return;
    }
    const list = legalNow.filter((a) => a.card === card);
    if (!list.length) {
      shakeRef.current += 1;
      setRejectShake({ card: index, nonce: shakeRef.current });
      cbRef.current.sound('invalid');
      cbRef.current.notice(illegalReason(st, 'gold', card), 'warn');
      return;
    }
    const sel = selectionRef.current;
    if (sel.card === index) {
      selectionRef.current = EMPTY_SELECTION;
      setSelection(EMPTY_SELECTION);
      return;
    }
    const enters = list.filter((a) => a.kind === 'enter');
    const splits = list.filter((a) => a.kind === 'split');
    const forces = list.filter((a) => a.kind === 'forceBurn');
    const moves = list.filter((a) => a.kind === 'walk' || a.kind === 'back' || a.kind === 'swap');
    const moveIds = Array.from(
      new Set(
        moves.flatMap((a) =>
          a.kind === 'walk' || a.kind === 'back' || a.kind === 'swap' ? [a.marbleId] : [],
        ),
      ),
    );
    const choices =
      (enters.length ? 1 : 0) + moveIds.length + (forces.length ? 1 : 0) + (splits.length ? 1 : 0);
    if (choices === 1) {
      if (enters.length) {
        cbRef.current.sound('select');
        void resolveRef.current(enters[0]);
        return;
      }
      if (forces.length) {
        cbRef.current.sound('select');
        void resolveRef.current(forces[0]);
        return;
      }
      if (splits.length === 1) {
        cbRef.current.sound('select');
        void resolveRef.current(splits[0]);
        return;
      }
      if (moveIds.length === 1) {
        const mine = moves.filter(
          (a) =>
            (a.kind === 'walk' || a.kind === 'back' || a.kind === 'swap') &&
            a.marbleId === moveIds[0],
        );
        if (mine.length === 1) {
          cbRef.current.sound('select');
          void resolveRef.current(mine[0]);
          return;
        }
        cbRef.current.sound('select');
        const nextSel: Selection = {
          card: index,
          marbleId: moveIds[0],
          splitArmed: false,
          splitSteps: null,
          targetId: null,
        };
        selectionRef.current = nextSel;
        setSelection(nextSel);
        return;
      }
    }
    cbRef.current.sound('select');
    const nextSel: Selection = { card: index, marbleId: null, splitArmed: false, splitSteps: null, targetId: null };
    selectionRef.current = nextSel;
    setSelection(nextSel);
  }, []);

  const onMarblePress = useCallback((id: string) => {
    if (!interactiveRef.current || uiPhaseRef.current !== 'idle') return;
    const st = stateRef.current;
    const sel = selectionRef.current;
    if (sel.card === null) return;
    const card = st.players.gold.hand[sel.card];
    if (!card) return;
    const legalNow = getLegalActions(st);
    const cardActs = legalNow.filter((a) => a.card === card);
    if (!cardActs.length) return;
    const setSel = (next: Selection) => {
      selectionRef.current = next;
      setSelection(next);
    };

    if (sel.splitArmed) {
      const splits = cardActs.filter((a) => a.kind === 'split');
      if (!splits.length) return;
      if (sel.marbleId === null) {
        const mineSplits = splits.filter((a) => a.kind === 'split' && a.parts[0].marbleId === id);
        if (!mineSplits.length) return;
        const stepOpts = Array.from(
          new Set(mineSplits.map((a) => (a.kind === 'split' ? a.parts[0].steps : 0))),
        );
        if (stepOpts.length === 1) {
          applySplitStep(id, stepOpts[0]);
        } else {
          cbRef.current.sound('select');
          setSel({ ...sel, marbleId: id });
        }
        return;
      }
      if (sel.splitSteps === null) {
        if (id !== sel.marbleId && splits.some((a) => a.kind === 'split' && a.parts[0].marbleId === id)) {
          cbRef.current.sound('select');
          setSel({ ...sel, marbleId: id, splitSteps: null, targetId: null });
        }
        return;
      }
      const matches = splits.filter(
        (a) =>
          a.kind === 'split' &&
          a.parts[0].marbleId === sel.marbleId &&
          a.parts[0].steps === sel.splitSteps &&
          a.parts[1].marbleId === id,
      );
      if (matches.length === 1) {
        cbRef.current.sound('select');
        void resolveRef.current(matches[0]);
      }
      return;
    }

    const nonSplit = cardActs.filter((a) => a.kind !== 'split' && a.kind !== 'forceBurn');
    if (sel.marbleId !== null) {
      const sw = nonSplit.find((a) => a.kind === 'swap' && a.marbleId === sel.marbleId && a.targetId === id);
      if (sw) {
        cbRef.current.sound('select');
        void resolveRef.current(sw);
        return;
      }
    }
    if (sel.marbleId === id) return;
    const mine = nonSplit.filter(
      (a) =>
        (a.kind === 'enter' || a.kind === 'walk' || a.kind === 'back' || a.kind === 'swap') &&
        a.marbleId === id,
    );
    if (!mine.length) return;
    if (mine.length === 1) {
      cbRef.current.sound('select');
      void resolveRef.current(mine[0]);
      return;
    }
    cbRef.current.sound('select');
    setSel({ ...sel, marbleId: id, targetId: null, splitSteps: null });
  }, [applySplitStep]);

  const onDestPress = useCallback(
    (key: string) => {
      if (!interactiveRef.current || uiPhaseRef.current !== 'idle') return;
      if (key.startsWith('split1:')) {
        const parts = key.split(':');
        const marbleId = parts[1];
        const steps = Number(parts[2]);
        const sel = selectionRef.current;
        if (sel.splitArmed && marbleId && Number.isFinite(steps)) {
          applySplitStep(marbleId, steps);
        }
        return;
      }
      const act = getLegalActions(stateRef.current).find((a) => actionKey(a) === key);
      if (act) {
        cbRef.current.sound('select');
        void resolveRef.current(act);
      }
    },
    [applySplitStep],
  );

  const onChipPress = useCallback((chip: ChipId) => {
    const st = stateRef.current;
    if (st.turn !== 'gold' || uiPhaseRef.current !== 'idle' || pausedRef.current) return;
    const sel = selectionRef.current;
    if (sel.card === null) return;
    const card = st.players.gold.hand[sel.card];
    if (!card) return;
    if (chip === 'split') {
      cbRef.current.sound('select');
      const nextSel: Selection = { card: sel.card, marbleId: null, splitArmed: true, splitSteps: null, targetId: null };
      selectionRef.current = nextSel;
      setSelection(nextSel);
      return;
    }
    if (chip === 'whole7') {
      cbRef.current.sound('select');
      const nextSel: Selection = { card: sel.card, marbleId: null, splitArmed: false, splitSteps: null, targetId: null };
      selectionRef.current = nextSel;
      setSelection(nextSel);
      return;
    }
    if (chip === 'forceBurn') {
      const act = getLegalActions(st).find((a) => a.card === card && a.kind === 'forceBurn');
      if (act) {
        cbRef.current.sound('select');
        void resolveRef.current(act);
      }
    }
  }, []);

  const cancelSelection = useCallback(() => {
    if (selectionRef.current.card === null) return;
    selectionRef.current = EMPTY_SELECTION;
    setSelection(EMPTY_SELECTION);
    cbRef.current.sound('select');
  }, []);

  const onDeckPress = useCallback(() => {
    const st = stateRef.current;
    cbRef.current.notice(
      `Stock ${st.stock.length} · played ${st.discard.length} · deal ${st.dealNumber}`,
      'info',
    );
  }, []);

  const hint: GameHint | null = useMemo(
    () => (interactive && ui.hint ? { ...ui.hint, cardIndex: selection.card } : null),
    [interactive, ui.hint, selection.card],
  );

  const visuals: VisualMarble[] = useMemo(() => toVisualMarbles(renderMarbles), [renderMarbles]);

  const safeByPlayer = useMemo(() => {
    const out = { gold: 0, red: 0, blue: 0, green: 0 } as Record<Team, number>;
    for (const t of ['gold', 'red', 'blue', 'green'] as Team[]) out[t] = safeCount(state.marbles, t);
    return out;
  }, [state.marbles]);

  const finished = useMemo(() => {
    const out = { gold: false, red: false, blue: false, green: false } as Record<Team, boolean>;
    for (const t of ['gold', 'red', 'blue', 'green'] as Team[]) out[t] = isFinished(state.marbles, t);
    return out;
  }, [state.marbles]);

  const highlights: UiHighlight[] = useMemo(() => (interactive ? ui.highlights : []), [interactive, ui.highlights]);
  const dests: UiDest[] = useMemo(() => (interactive ? ui.dests : []), [interactive, ui.dests]);
  const routes: UiRoute[] = useMemo(() => (interactive ? ui.routes : []), [interactive, ui.routes]);

  const debugPayload = useMemo(
    () => ({
      turn: state.turn,
      uiPhase,
      dealNumber: state.dealNumber,
      turnCount: state.turnCount,
      winner: state.winner,
      hand,
      forceBurn: state.forceBurn,
      selection,
      hint: hint ? { text: hint.text, tone: hint.tone, chips: hint.chips.map((c) => c.id) } : null,
      highlights: highlights.map((h) => ({ id: h.id, tone: h.tone })),
      dests: dests.map((d) => ({ key: d.key, x: d.x, y: d.y, badge: d.badge, tone: d.tone })),
      routes: routes.map((r) => r.points.length),
      legal: legal.map((a) => ({
        key: actionKey(a),
        kind: a.kind,
        card: a.card,
        marbleId: a.kind === 'enter' || a.kind === 'walk' || a.kind === 'back' || a.kind === 'swap' ? a.marbleId : null,
        steps: a.kind === 'walk' || a.kind === 'back' ? a.steps : null,
        targetId: a.kind === 'swap' ? a.targetId : null,
      })),
      board: toVisualMarbles(state.marbles).map((m) => ({ id: m.id, owner: m.team, zone: m.zone, x: m.x, z: m.z })),
      safe: safeByPlayer,
    }),
    [state, uiPhase, hand, selection, hint, highlights, dests, routes, legal, safeByPlayer],
  );
  const debugRef = useRef(debugPayload);
  useEffect(() => {
    debugRef.current = debugPayload;
  }, [debugPayload]);
  useEffect(() => {
    if (!DEBUG_ENABLED) return undefined;
    const g = globalThis as unknown as {
      __jackarooDebug?: {
        snapshot: () => unknown;
        fastForward?: () => unknown;
        previewShuffle?: () => void;
        previewCinematic?: (tone?: string) => void;
        skipIntro?: () => string;
      };
    };
    g.__jackarooDebug = {
      snapshot: () => ({ ...debugRef.current, lastCinematic: lastCineRef.current }),
      previewShuffle: () => setDeckShuffleNonce((n) => n + 1),
      skipIntro: () => {
        if (uiPhaseRef.current !== 'dealing') return 'not-in-intro';
        runIdRef.current += 1;
        const rid = runIdRef.current;
        setPhase('idle');
        driveRef.current(rid);
        return 'skipped';
      },
      previewCinematic: (tone?: string) => {
        const p: CinematicPayload =
          tone === 'grief'
            ? { kind: 'grief', player: 'gold', message: 'Your marble was sent back to home' }
            : { kind: 'glory', captor: 'gold', victim: 'red', message: 'You captured Layla’s marble' };
        lastCineRef.current = p;
        cbRef.current.cinematic(p);
      },
      fastForward: () => {
        if (stateRef.current.phase !== 'AWAITING_ACTION') return { error: 'game already over' };
        runIdRef.current += 1;
        const runId = runIdRef.current;
        resolvingRef.current = true;
        pendingDoneRef.current.clear();
        let st = stateRef.current;
        const rng = makeRng((Math.random() * 0xffffffff) >>> 0);
        let steps = 0;
        let cg = 0;
        let cr = 0;
        while (st.phase === 'AWAITING_ACTION' && steps < 6000) {
          const prof = st.turn === 'gold' ? 'balanced' : botProfileFor(st.turn);
          const choice = chooseBotAction(st, prof, rng.next);
          if (!choice) break;
          const res = applyUnchecked(st, choice.action);
          if (!res.ok) break;
          for (const e of res.events) {
            if (e.type === 'CAPTURE') {
              if (SIDE_OF[e.by] === 'gold') cg += 1;
              else cr += 1;
            }
          }
          st = res.state;
          steps += 1;
        }
        stateRef.current = st;
        setState(st);
        setRenderMarbles(cloneMarbles(st.marbles));
        setMoves({});
        selectionRef.current = EMPTY_SELECTION;
        setSelection(EMPTY_SELECTION);
        setThinkingTeam(null);
        setPlayedCard(null);
        statsRef.current = { capturesGold: cg, capturesRed: cr };
        setStats(statsRef.current);
        if (st.phase === 'GAME_OVER') {
          resolvingRef.current = false;
          setPhase('gameover');
          cbRef.current.sound(st.winner === 'gold' ? 'victory' : 'defeat');
          pushFx('win', 0.5, 0.5, '');
        } else {
          resolvingRef.current = false;
          setPhase('idle');
          driveRef.current(runId);
        }
        return { steps, turns: st.turnCount, deals: st.dealNumber, winner: st.winner, phase: st.phase };
      },
    };
    return () => {
      if (g.__jackarooDebug) delete g.__jackarooDebug;
    };
  }, [pushFx, setPhase]);

  return {
    state,
    hand,
    turn: state.turn,
    dealNumber: state.dealNumber,
    stockCount: state.stock.length,
    discardCount: state.discard.length,
    safeByPlayer,
    finished,
    winner: state.winner,
    turnCount: state.turnCount,
    controller,
    uiPhase,
    myTurn: interactive,
    burnMode,
    thinkingTeam,
    timeLeft,
    visuals,
    moves,
    playedCard,
    fx,
    deckShuffleNonce,
    dealNonce,
    selection,
    playableByCard,
    highlights,
    dests,
    routes,
    hint,
    rejectShake,
    stats,
    onCardPress,
    onMarblePress,
    onDestPress,
    onChipPress,
    cancelSelection,
    onDeckPress,
    handleMovesDone,
    newGame,
  };
}

export type JackarooGame = ReturnType<typeof useJackarooGame>;
