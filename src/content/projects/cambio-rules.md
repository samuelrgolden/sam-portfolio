---
title: Cambio house rules
label: Solving Cambio
intro: The exact rules my friends and I play by. These are also the rules Kairos learned, and my game engine has a test for every one of them.
back: /projects/cambio/ | Back to Solving Cambio
---

## Setup

- Use one standard 52-card deck, with no jokers.
- Each player gets 4 cards face down in a 2×2 grid, and looks at their bottom two.
- The game works with 2 or more players. Kairos was trained on 2-player games.

## Card values and powers

The goal is to finish with the lowest total. A card's power only works if you throw it away right after drawing it.

| Card | Value | Power when thrown away |
|---|---|---|
| Red king | −2 | None |
| Ace | 1 | None |
| 2 through 6 | Face value | None |
| 7, 8 | 7, 8 | Look at one of your own cards |
| 9, 10 | 9, 10 | Look at one card belonging to another player |
| Jack, queen | 11, 12 | Blind swap: swap one of your cards with one of another player's, without looking |
| Black king | 13 | Look at any 2 cards, then swap any 2 (they don't have to be the ones you looked at) |

## Your turn

1. Draw a card from the deck. You can't draw from the discard pile.
2. Either swap it into your grid, replacing one of your cards (which goes face up on the discard pile), or throw it away.
3. A power only works if you throw away the card you just drew. A card you replaced doesn't trigger its power when it hits the pile.

Every power is optional, and so is every step of one.

## Flipping

- If the top card of the discard pile matches any card on the table, anyone can flip that card face up. Cards match if they have the same rank, so a red king and a black king match.
- If it's your own card, it's gone.
- If it's another player's card, it's gone, and you may give that player one of your cards. It goes face down into their empty slot, and they don't get to look at it.
- A flipped card goes onto the discard pile and becomes the new top card, so it can set up another flip.
- Anyone can flip at any time, not just on their own turn.
- **Wrong flip:** the card goes back face down, and whoever flipped it takes a penalty card from the deck without looking at it. Penalty cards go in a new slot next to your grid, so a hand can grow past 4 cards.

## What everyone sees

- Everyone sees *which* card gets looked at, swapped, given away or replaced, but not what it is.
- Thrown-away cards are face up, and a flipped card is seen by everyone, right or wrong.

## Calling Cambio

- At the start of your turn, you can call Cambio instead of drawing. Every other player then gets one more turn.
- **You can only call if you know every card in your hand, and they add up to less than 5.**
- Once you call, your cards are locked: nobody can look at them, swap them or flip them, and you can't flip anymore either.
- If you have no cards left at the start of your turn, you automatically call Cambio.
- **The caller has to be strictly lowest.** If anyone's total is less than or equal to yours, you lose. With 2 players, there are no draws.
- If the deck runs out, shuffle the discard pile (except its top card) into a new deck.

## How the computer version differs

A few things had to change so bots could play millions of games:

- **Flipping isn't a race.** After every discard, each player gets one chance to flip, in turn order starting with the next player.
- **Bots never forget** a card they've seen.
- **Games can't go on forever.** If nobody has called after 60 turns, the next player has to call.
- **Hands max out at 8 cards,** and you can't flip while your hand is full, since a wrong flip would have nowhere to put the penalty card.
