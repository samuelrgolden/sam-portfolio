---
title: Solving Cambio
label: Reinforcement learning · 2026
intro: In an effort to beat my friends at cards and learn how to implement a reinforcement learning model, I rebuilt my favorite card game in Python and trained a neural network to play it from scratch. My bot, named Kairos (the Greek god of opportunity), beats a solid rule-based player 58% of the time, and even beats me!
hero: /work/cambio/hero.webp
heroAlt: Playing cards scattered face up on a table, with the ace of spades in focus
tools: Python, Gymnasium, Stable-Baselines3
date: October 2026
result: Beats a rule-based player 58.1% of the time
back: /projects/ | All projects
---

## What is Cambio?

Cambio, otherwise known as Cabo, is a memory-based strategy card game that can be played with 2 or more people. The goal of Cambio is to finish with the lowest total sum of the cards in your hand. To begin the game, each player is dealt four cards face down in a grid, and looks at the bottom two, once.

On your turn you draw a card, then either swap it into your hand or throw it away. If you take it, you must swap with a card in your hand. However, throwing away certain high cards (that you just drew) triggers different powers:

- **7 or 8:** look at one of your own cards.
- **9 or 10:** look at one of your opponent's cards.
- **Jack or queen:** blindly swap one of your cards with one of theirs.
- **Black king:** look at any two cards, then swap any two.

Red kings are worth −2, so you never want to lose one.

The twist is **flipping**. Whenever the top card of the discard pile matches a card on the table, anyone can flip that card face up. If it's yours, it's gone from your hand. If it's your opponent's, it's gone and you hand them one of your cards to replace it. However, if you flip the wrong card, you take a penalty card into your hand face down.

When you think you're the lowest, you call "Cambio." Everyone else gets one more turn, and then the hands are revealed. Under our house rules you can only call when you know every card in your hand and they add up to less than 5, and the caller has to be strictly lowest: a tie goes to the other player.

[Read the full house rules →](/projects/cambio/rules/)

## Training my bot

So why is Cambio such a hard game for a computer to learn? Why might this be an interesting problem to solve (other than Cambio being lots of fun)? The biggest reason is that most of the game is hidden. At the start of a game with just 2 players, there are eight cards on the table and you only know two of them. Since suits don't matter in Cambio, the six cards you can't see could be any of about **7.4 million** different combinations, and that's before anyone has even taken a turn. From there, cards get swapped, flipped and given away, often without anyone seeing them.

The number of ways a whole game can play out is even bigger. In a typical game, the two players make about 52 real decisions between them, with around 6 options each time, and every draw from the deck adds another layer of chance. Multiplying all of those options together (the same back-of-the-envelope method Claude Shannon used for chess), a single game of Cambio can play out in roughly **a 1 followed by 63 zeros** different ways. That's more than the number of atoms in the Earth, which is about a 1 followed by 50 zeros. Chess is still bigger at around a 1 followed by 120 zeros, however in chess you can see the whole board. In Cambio, you can't see most of it.

<div class="scale">
  <div class="scale-row"><span class="scale-label">Hidden cards you could be dealt at the start</span><span class="scale-num">7,360,117</span></div>
  <div class="scale-row"><span class="scale-label">Atoms in the Earth</span><span class="scale-num">{{10^50}}</span></div>
  <div class="scale-row is-key"><span class="scale-label">Ways one game of Cambio can play out</span><span class="scale-num">{{10^63}}</span></div>
  <div class="scale-row"><span class="scale-label">Ways a game of chess can play out</span><span class="scale-num">{{10^120}}</span></div>
  <p class="scale-note">The last three are rounded to the nearest power of ten.</p>
</div>

This means the bot can't just memorize good moves. When I tested Kairos over 20,000 games, **90%** of the decisions it made came in a situation that never came up again, and that's even when ignoring the discard pile and the turn number. To play well, it has to learn general ideas that carry over to situations it has never seen before, which is something that really fascinated me about this project.

Two more things make Cambio tricky. First, a card is worth more than its points. Knowing a card lets you flip it when its match shows up, swap it away, or call Cambio, so a known 7 can be worth more than a 3 you've never seen. Second, in training, the only thing that matters is winning. A low hand still loses if your opponent is lower, so I didn't reward the bot for anything except winning, which it only finds out at the end of a game that lasts about 15 turns.

To train Kairos, I first rebuilt the game in Python and wrote a rule-based bot that plays like a careful person, to use as a benchmark. Then I used reinforcement learning, where Kairos plays games over and over and slowly makes the moves that led to wins more likely. Over 20 million decisions (about 44 minutes on my laptop), it went from not being able to win a single game to beating the rule-based bot more often than not. It took me three tries to get there, which I go through in detail [further down](#how-i-built-it).

## The results

Kairos beats the rule-based bot I wrote as a benchmark **58.1% of the time** (± 1.0%, over 10,000 games). It does even better when it goes first, winning 61.8% of those games, compared to 54.4% when it goes second.

The rule-based bot isn't easy to beat either. It plays the way a careful person would: it treats any card it hasn't seen as the deck average (about 6.4), only keeps a drawn card if it's better than its worst card, flips every match it knows about, swaps its worst card for its opponent's best, and calls Cambio as soon as the rules allow it to. When it plays against a copy of itself, it wins half the time.

![Line chart of Kairos's win rate against the rule-based bot over 20 million training decisions. It sits at zero for about 7 million, climbs steeply, passes 50% at 13.5 million, and levels off around 57%.](/work/cambio/fig-winrate.webp "Kairos passes the rule-based bot at 13.5 million decisions and levels off just under 60%. Each checkpoint is 2,000 games; the final 10,000-game test put it at 58.1%.")

However, Kairos doesn't just win more, it also plays the game differently:

| Against the rule-based bot | Kairos | Rule-based bot |
|---|---|---|
| Calls Cambio | 50% of games | 50% of games |
| Wins when it calls | 89% | 79% |
| Uses its jacks and queens | 88% | 33% |
| Opponent's final hand total | 5.4 | 4.6 |

Kairos keeps high cards that a careful player would throw away, uses almost every jack and queen it draws, and leaves its opponent with a worse hand at the end. If you want to learn the strategies it figured out (and use them on your own friends), keep reading! Or you can [skip straight to them](#strategies).

<div class="ctas article-ctas">
  <span class="pill ghost soon" aria-disabled="true">Play against Kairos <em>(coming soon)</em></span>
  <a class="pill" href="/projects/cambio/rules/">Read the rules</a>
</div>

<a id="how-i-built-it"></a>

## How I built it

### Step 1: Building the game

I began my build by writing out each of our house rules in full, and quickly realized that I would face limitations. After some time, I constructed a game engine in Python around the rule set, but it was not without flaws and caveats. Most importantly, I had to test that every rule was working properly. However, my tests could only catch the situations I thought of, and I knew that a learning bot would find and exploit any bug in the rules. So after every single move, I have the engine also check a list of things that must always be true: every card is somewhere, no player ever "knows" a card wrong, and nobody can see a card someone else just drew. To add on, I also wrote a stress test that plays random games with those checks turned on. With the gymnasium for my bot complete, the finished engine plays about 2,000 games a second.

That said, I was forced to make two simplifications so a computer could play, which are the limitations I mentioned above. At a real table, flipping is a race, and whoever grabs the card first gets to flip it. In my engine, every player gets one chance to flip after each discard, in turn order. While subtle, this does change strategy within the game, because flipping is so powerful. The bots also never forget a card they've seen (unlike me).

### Step 2: A benchmark to beat

Before training anything, I wrote two simple opponents: a bot that plays random legal moves, and the rule-based bot I described above. The random bot is, as you can imagine, terrible. However, the rule-based bot is about as good as an intermediate player, and that's the bar Kairos has to clear. 

### Step 3: Setting the game up for reinforcement learning

Reinforcement learning needs three things: what the bot can see, what it can do, and how it's scored.

- **What it sees:** Kairos sees 407 numbers that describe everything it knows at that moment, including which of its own cards it has seen and what they are, which of its opponent's cards it has seen, what's on the discard pile, and what its opponent has looked at. **This is derived from the game engine.**
- **What it can do:** one of 20 moves (draw, keep a card in a slot, discard, peek, swap, flip, or call), with any illegal moves blocked out at each step. Again, this is derived from the game engine.
- **How it's scored:** +1 for a win and −1 for a loss, only when the game ends, with nothing in between. **We want to win, so that's what we reward Kairos for doing.** If I were to reward Kairos for, say, getting to a low hand, Kairos would get "good" at Cambio, but would have no guarantee of winning or understanding of why it won.

### Kairos's brain

Under the hood, Kairos is two small neural networks, each with two layers of 256 neurons. The **player** network picks the moves, and the **coach** network looks at any position and estimates how likely Kairos is to win from there. This is a very standard setup for deep reinforcement learning models. After each batch of games, the coach's estimates show which moves turned out better than expected, and the player makes those moves more often. The coach is essential, because it allows Kairos to figure out which moves helped it win and which didn't. This algorithm is called PPO (proximal policy optimization), and I used the masked version from Stable-Baselines3, which stops the bot from ever picking an illegal move.

The player and coach learn together. The player (usually called the actor) decides what to do, and the coach (the critic) predicts how likely Kairos is to win from any point in the game. After each batch of games, every move gets graded against the coach's expectations: if things went better than the coach predicted, the player makes that move more likely in similar situations, and if they went worse, less likely. At the same time, the coach updates its predictions toward what actually happened, so its grading gets sharper as the player gets stronger. This is how Kairos learns from a reward that only comes at the end of the game, since the coach turns one final win or loss into feedback on every single move.

### Kairos Version 0: the turn-one trap

My first run used the rules as I had first written them, except with no limit on when a bot could call Cambio. Within about 30 seconds of training, Kairos was calling Cambio on its very first turn in every single game. Calling blind like this catches the rule-based bot before it knows its own hand, and it won 27% of the time, but this is not how you play Cambio. Kairos stayed stuck there for millions of steps and never learned to beat the rule-based bot consistently. 

This is a trap, not a strategy. Any step toward actually playing the game would make it lose more often at first, so the bot never takes that step. It also showed me that my rules were missing something, so I added the calling rule we actually play with: you can only call if you know every card in your hand and they add up to less than 5.

![Line chart of version 0 over 4.25 million training decisions. The share of games where it calls Cambio sits near 100% the whole time, while its win rate jumps to 27% and creeps up to 34%.](/work/cambio/fig-trap.webp "With no limit on calling, version 0 called Cambio in almost every game and never won more than 34%.")

### Kairos Version 1: zero wins

Under the real calling rule, Kairos won **0 out of 2,000 games** at every checkpoint across 5 million training steps.

The problem was that to win you have to call, to call you have to know your whole hand, and an untrained bot never knows its whole hand. It flipped cards at random, got them wrong, and took penalty cards it couldn't see, so its hands averaged around 50 points. Since every game ended in the same −1, there was nothing for it to learn from. A loss is a loss whether you played well or badly.

### Kairos Version 2: an opponent that grows with it

To fix this, I gave Kairos a weaker opponent that gets stronger as Kairos improves. I added a skill dial to the rule-based bot: at a skill of 0.3, it makes the rule-based move 30% of the time and a random move otherwise. Whenever Kairos won more than 55% of its recent training games, the dial went up, and whenever it won less than 45%, the dial went down. I still tested every checkpoint against the full-strength rule-based bot, so the scores stayed honest.

This worked, but slowly. Kairos got stuck with the dial at 0.3 for about six million steps before it finally broke through. After 10 million steps, it beat the full rule-based bot 11% of the time. The biggest change was that it stopped flipping cards it wasn't sure about. It cut its wrong flips to zero by barely flipping at all, and its final hand total dropped from about 50 to 12.5. Not great, but progress!

### Kairos Version 3: clearer eyes and a slower cool-down

For the final version, I made two changes.

**Spelling out matches.** Before, Kairos had to figure out from raw numbers that the card in its hand matched the card on the pile. Instead, I added two numbers for every card: whether the card matches the top of the pile, and, for a card it hasn't seen, the chance that it does.

**Exploring less over time.** PPO has an exploration bonus that pushes the bot to try moves it isn't sure about. I had this bonus start high and shrink tenfold over training, so Kairos experiments early on and commits to what works later.

With these changes, Kairos was now a fully fledged Cambio player. After 20 million steps and about 44 minutes of training on my laptop, Kairos surpassed the rule-based bot, beating it more than half the time (**58.1%**). Kairos still stalled in training at a difficulty dial of 0.3, but it broke through around 7.5 million steps, and improved from there to the 58% win rate. 

![Two stacked line charts sharing a training axis. Top: win rate against the full rule-based bot for version 1 (flat at 0% for 5 million decisions), version 2 (reaching 11% by 10 million) and version 3 (reaching about 57% by 20 million). Bottom: the training opponent's skill for versions 2 and 3, both stuck at 30% for millions of decisions before rising; version 3's reaches 100% at 13.5 million.](/work/cambio/fig-versions.webp "Version 1 never won a game. The skill dial let versions 2 and 3 learn, and version 3 broke out sooner and went much further.")

![Two line charts over training. Left: Kairos's final hand total falls from about 50 to under 5, while the rule-based bot's rises from about 2 to 5. Right: Kairos's wrong flips per game fall from about 4 to nearly 0 around 8 million decisions, while its right flips rise from near 0 to almost 2.](/work/cambio/fig-hand-flips.webp "Version 3's hand total drops from about 50 to under 5. Wrong flips all but disappear around 8 million decisions, and right flips climb once it learns to track matches.")

![Heatmap of how often Kairos keeps each drawn card, from red king to black king, at every training checkpoint. At first every card is kept about 85 to 90% of the time. By the end, red kings and aces through 3s are kept almost always, 7s through queens about a third to half the time, and black kings never.](/work/cambio/fig-keep-heatmap.webp "At first Kairos keeps almost every card it draws. By the end a clear line has formed: low cards kept, high cards kept only some of the time, and the black king always thrown for its power.")

<a id="strategies"></a>

## What Kairos learned

To figure out how Kairos plays, I recorded every decision it made over 4,000 games against the rule-based bot, along with the situation it was in and what happened next. I compared that with the rule-based bot playing the same games, fit small decision trees to turn its habits into simple rules, and tested some habits directly by switching off one decision and replaying 20,000 games.

### 1. Learn your hand first

On its first turn, Kairos puts 91% of the cards it draws into a slot it hasn't seen, even high cards, and 69% on its second turn. It starts each game with two unseen cards, and by its second turn that's down to 1.1 on average, and 0.5 by its third. Only after that does it start using power cards. The rule-based bot only keeps a card that beats its worst one, so it learns its hand much more slowly.

![Line chart of the share of draws kept in an unseen slot by turn number. Kairos starts at 91% on turn 1 and 69% on turn 2, then falls to about 10%. The rule-based bot starts at 13%, peaks at 36% on turn 3, then falls.](/work/cambio/fig-unseen-by-turn.webp "Kairos fills its unseen slots in its first two turns. The rule-based bot never commits to it the same way.")

### 2. A known 9 beats a mystery card

This was the biggest surprise to me. Kairos keeps 7s, 8s, 9s, 10s, jacks and queens far more often than the rule-based bot does, but only in one situation: when it still has a card it hasn't seen. A decision tree boils its choices down to four rules that match 87% of its keep-or-throw decisions:

- **6 or under:** keep it.
- **7 through queen, and you still have an unseen card:** keep it, in that unseen slot.
- **7 or higher, and you know your whole hand:** throw it away.
- **Black king:** throw it away and use its power.

How often it keeps a 7 through queen depends almost entirely on how much of its hand it hasn't seen: 10% of the time when it knows everything, 63% with one unseen card, and 97% with two. For the rule-based bot, those numbers are 2%, 5% and 19%.

So is this a mistake? To test it, I took Kairos, blocked only that one habit (no keeping a 9 through queen in an unseen slot), and replayed the same games. Its win rate fell by 2.2 points (± 1.0), so the habit actually helps.

The reason comes down to the calling rule. You can't call until you know every card, so turning a mystery card into a known one is worth something on its own. Plus, the high cards don't stick around for long: only 7% of the high cards it keeps are still in its hand at the end of the game. Most get replaced later (44%) or flipped away when their match shows up (36%).

![Grouped bar chart of how often each bot keeps a drawn 7 through queen. When it knows its whole hand: Kairos 10%, rule-based bot 2%. With one card unseen: 63% and 5%. With two cards unseen: 97% and 19%.](/work/cambio/fig-high-keeps.webp "The less of its own hand Kairos has seen, the more willing it is to keep a high card. The rule-based bot almost never does.")

### 3. Jacks and queens are weapons

Kairos uses 88% of the jacks and queens it draws, while the rule-based bot only uses 33%. Kairos is also picky about what it swaps:

- 97% of the time, it takes a card its opponent has already looked at.
- 85% of the time, it hands over a card its opponent has never seen.

Both of these make sense. The cards your opponent has looked at are usually the ones they chose to keep, so they tend to be low. And handing them a card they've never seen means they can't call Cambio until they find out what it is.

### 4. Flip their cards, think twice about your own

When Kairos knows one of its opponent's cards matches the pile, it flips it 91–100% of the time. However, it's choosier with its own cards: it only flips its own aces 47% of the time and its 2s 63% of the time, compared with 91% for its 4s.

My guess (which I haven't tested yet) is that every flip puts a new card on top of the pile, giving the opponent a fresh chance to match it. A low card is already helping you, so flipping it away gives the opponent an opening for very little gain.

### 5. Call early, wait if they're close

Kairos and the rule-based bot both call Cambio in about half their games, but Kairos wins 89% of its calls compared to the rule-based bot's 79%. Early in the game, up to its 7th turn, it calls 83% of the times it's allowed to. Later on, if it knows its opponent's hand is very low, it holds off.

### What this says about the game itself

**Luck matters less than you'd think.** A rule-based bot that can see every card on the table beats the normal rule-based bot 84% of the time. So even with perfect information, you still lose about one game in six to a bad deal. Most of what decides a game is what you know, not what you draw.

**Memory is a big part of it.** The bots never forget a card, but I do. I've played seven games against the two bots, and I'm 2–2 against Kairos and 2–1 against the rule-based bot. My losses to Kairos came down to memory slips (I flipped a 10 I already knew about, and blind-swapped away a 2 I knew I had) and to Kairos using what it knew about my cards. In one game, it used a black king to rearrange my hand, then flipped my 2 the moment I discarded a 2! Overall, Kairos would have made the same move I made 76% of the time.

**A caveat.** These are Kairos's habits against one opponent. Some of them might take advantage of that opponent's blind spots (the rule-based bot never reacts to what Kairos knows about its cards), rather than being good Cambio against anyone. Next, I want to train Kairos against copies of itself and against bots built specifically to beat it.

### How to beat your friends

1. **Spend your first two turns learning your hand.** Put the cards you draw into slots you haven't seen, even the high ones.
2. **Keep anything 6 or under.**
3. **Only keep a 7 through queen while you still have a card you haven't seen, and put it in that slot.** Once you know your whole hand, throw them away.
4. **Always throw away a black king and use its power.**
5. **Never waste a jack or queen.** Take a card your opponent has looked at, and give them one they haven't.
6. **Always flip your opponent's matches.** But don't rush to flip your own aces and 2s.
7. **Early in the game, call as soon as you're allowed.** Later on, if you know their hand is very low, wait.

<div class="ctas article-ctas">
  <span class="pill ghost soon" aria-disabled="true">Play against Kairos <em>(coming soon)</em></span>
  <a class="pill" href="/projects/cambio/rules/">Read the rules</a>
</div>
