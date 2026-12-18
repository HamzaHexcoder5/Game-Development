import io

p = 'src/jackaroo/useJackarooGame.ts'
s = io.open(p, encoding='utf-8').read()

# 1) types
a = s.index("export type CinematicTone = 'glory' | 'grief' | 'gold';")
b = s.index("export type GameCallbacks = {")
s = s[:a] + """export type CinematicPayload =
  | { kind: 'glory'; captor: Team; victim: Team; message: string }
  | { kind: 'grief'; player: Team; message: string };

""" + s[b:]

old = "import { DEBUG_ENABLED, logAction, logTurnStart } from './debug';"
new = "import { DEBUG_ENABLED, logAction, logTurnStart } from './debug';\nimport { GRIEF_TOTAL_MS, GLORY_TOTAL_MS, INTRO_TOTAL_MS } from './CinematicPanels';"
assert old in s
s = s.replace(old, new)

# 2) replace animateTimeline
a = s.index("  const animateTimeline = useCallback(")
b = s.index("  const drive = useCallback((runId: number) => {")
new_timeline = r'''  const animateTimeline = useCallback(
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

'''
s = s[:a] + new_timeline + s[b:]

# 3) intro sleeps
n = s.count("await sleep(DEBUG_ENABLED ? 13600 : 2200);")
assert n == 2, n
s = s.replace("await sleep(DEBUG_ENABLED ? 13600 : 2200);", "await sleep(INTRO_TOTAL_MS);")

# 4) debug previewCinematic payload
a = s.index("      previewCinematic: (tone?: string) => {")
b = s.index("      fastForward: () => {")
new_prev = """      previewCinematic: (tone?: string) => {
        const p: CinematicPayload =
          tone === 'grief'
            ? { kind: 'grief', player: 'gold', message: 'Your marble was sent back to home' }
            : { kind: 'glory', captor: 'gold', victim: 'red', message: 'You captured Layla’s marble' };
        lastCineRef.current = p;
        cbRef.current.cinematic(p);
      },
"""
s = s[:a] + new_prev + s[b:]

# 5) cancelSelection callback (insert before onDeckPress)
old = "  const onDeckPress = useCallback(() => {"
new = """  const cancelSelection = useCallback(() => {
    if (selectionRef.current.card === null) return;
    selectionRef.current = EMPTY_SELECTION;
    setSelection(EMPTY_SELECTION);
    cbRef.current.sound('select');
  }, []);

  const onDeckPress = useCallback(() => {"""
assert old in s
s = s.replace(old, new)

old = """    onCardPress,
    onMarblePress,
    onDestPress,
    onChipPress,
    onDeckPress,"""
new = """    onCardPress,
    onMarblePress,
    onDestPress,
    onChipPress,
    cancelSelection,
    onDeckPress,"""
assert old in s
s = s.replace(old, new)

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('hook patched v2')
