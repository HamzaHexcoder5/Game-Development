# Jackaroo — AGK Classic ruleset (locked)

This is the single ruleset implemented by `src/jackaroo/engine`. It is a consistent merge of the
platform's existing published rules (lobby "How to play" + table rules) with the common Gulf/online
Jackaroo standard (Dananeer, PlayJackaroo House, TableEx). Where sources conflicted, the choice is
noted below. All tunables live in `rules.ts` (`RULESET`), so a house-rule variant can be switched on
without touching UI code.

## Table and equipment

- 4 players in 2 partnerships; partners sit opposite: **Gold + Blue** vs **Red + Green**.
- Turn order around the table: Gold → Red → Blue → Green (existing platform seating).
- One standard 52-card deck, no jokers. Suit never changes a card's effect — only the rank matters.
- 16 marbles (4 per player). Board track = the 76-hole loop on `jackaroo_board.png`.
  Each player's corner pad (4 holes) is their **home** (marbles wait there) and their
  **safe zone** (marbles finish there, marked as safe and untouchable).

## Dealing and the deck

- First deal starts with **Gold (you)**; each following deal starts with the next seat.
- 5 cards to each player (round-robin), dealt from a shuffled 52-card stock; 32 stay in the stock.
  (Project's existing help text specifies 5-card hands.)
- One card is played per turn; the card goes to the discard pile.
- When **all four hands are empty** the discards and remaining stock are gathered (always 52 cards),
  reshuffled and a fresh 5-card hand is dealt by the next dealer seat. `dealNumber` increments.
- A player who runs out of cards before the others simply sits out (skipped) until the next deal.

## Positions and progress

Each marble has a linear progress `p` relative to its owner's start cell `S` (index in the 76-cell loop):

| p | meaning |
|---|---------|
| home | waiting in the player's pad; cannot be moved or touched |
| 0 | own start square ("base") |
| 1 … 75 | track cells `(S + p) mod 76` |
| 76 … 79 | own safe zone, places 1 … 4 (place 4 is deepest) |

A marble walks a full lap (75 cells) and its next step turns into the safe lane at place 1, then
places 2, 3, 4. Total journey from base to deepest place: 79 steps.

## Turn flow

A turn is: **select one card → pick a legal marble (and destination / second marble if needed) → resolve →
turn passes**. Playing is compulsory whenever any card has a legal move.

- **Stuck:** if no card in hand has a legal move, the player burns (discards) one card and the turn passes.
- **Stuck at home:** if the player has no marble on the board and no card that can bring one out, the
  whole hand is burned at once and the player sits out until the next deal.
- **Forced burn:** a 10 played as "force burn" makes the next player burn one card of their choice
  and lose that turn (if the next player holds no cards, the 10 is only a 10-step move).

## Card rules

| Card | Effect |
|------|--------|
| A | Bring a marble out of home onto your base, **or** move 1, **or** move 11. |
| K | Bring a marble out of home onto your base, **or** move 13. |
| Q | Move 12 forward. |
| J | Swap one of your track marbles with an **opponent's** track marble. Never partner, never own, never protected. Swap never captures. |
| 10 | Move 10 forward, **or** force the next player to burn a card (above). |
| 7 | Move 7 with one marble, **or** split the 7 across two of your marbles (1+6 … 6+1). Order matters: the second part is judged on the board after the first part has moved. Each part may capture. |
| 5 | Move **any marble on the track** 5 spaces forward (yours, your partner's or an opponent's). An opponent's marble may not be delivered into its safe zone. A marble on its own base cannot be moved by a 5. |
| 4 | Move 4 spaces **backwards**. Wraps around the loop from your base (p=0 → p=72, i.e. 4 steps from safety). Never enters, exits or moves inside the safe lane. |
| 2, 3, 6, 8, 9 | Move that many spaces forward. |

## Movement, blocking and capture

1. **Exact count** — a card moves its full value; a marble may never overshoot place 4 of its safe zone.
2. **Never pass your own colour** — your other marbles on the track block your path, forwards and
   backwards. You *may* land on them: the landed-on marble goes home (same for partner and opponents).
   You cannot overtake your own marble.
3. **Base protection** — a marble standing on its own start square (p = 0) cannot be passed, landed on,
   swapped or moved by a 5 (not even by its owner). Its owner can still move it with their own walk cards;
   protection ends the moment it leaves.
4. **Walls** — two marbles (any colours) on neighbouring track cells form a wall: the **front** marble
   is protected (cannot be passed, landed on or swapped). The back marble stays exposed.
5. **Passing** — other players' unprotected marbles may be passed freely; capture happens only by
   **landing exactly** on the marble's cell.
6. **Safe zone** — a private 4-place lane. Exact count only (no overshoot); other marbles cannot be
   passed or landed on inside the lane; a marble in safety cannot be captured, swapped or moved by a 4
   or a 5. Because places are filled from the entrance inward, the first marble in should be pushed as
   deep as possible.
7. **Entering (A/K)** — places one of your home marbles on your base (p = 0). If your own marble is
   already on its base, you cannot bring another out. Any unprotected marble sitting on your base
   (opponent, or even partner) is captured and sent home.
8. **Captures** — landing on any unprotected marble sends it back to its owner's home pad (free pad
   slot). This includes your own and your partner's marbles.

## Partnerships and winning

- A player moves only their own marbles until all four are safe.
- Once all four of a player's marbles are safe, that player becomes the **helper**: from then on their
  cards move their partner's marbles (including bringing them out with A/K).
- The team wins the moment all 8 marbles of its two players are safe. The game ends immediately.

## Rule-variant notes (conflicts and choices)

- **King:** PlayJackaroo/TableEx regular King only enters; this platform's published rules say
  "Bring a marble out, or move 13" and explicitly reject "the King captures every marble it passes".
  → Implemented: enter or move 13; no sweep/kills along the way.
- **Jack partner swap:** Dananeer allows swapping with a partner; this platform's table rules
  explicitly say the Jack cannot swap with a teammate. → Opponents only.
- **5 card:** enabled as a house card moving any track marble (platform + complex-mode standard).
- **10 card:** enabled as move 10 or force burn (platform rule + complex-mode standard).
- **Hand size:** 5 cards per deal (platform help text) rather than 4-4-5.
- **Turn order & start:** existing platform order Gold→Red→Blue→Green, first deal starts with Gold.
- **Track start spacing:** the board art has 76 loop holes; starts come from the existing board
  mapping (`START_INDEX`), each marble's lap is the same 76 holes.
