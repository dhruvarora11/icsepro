# Probability
> Probability tells how likely something is, as a number from 0 to 1. Write out all the outcomes first, count the good ones, and divide. That is the whole chapter.
## The words
Random experiment :: An experiment whose outcomes are all known, but nobody can say which will come.
Outcome :: One possible result of an experiment.
Sample space (S) :: The set of all possible outcomes.
Event (E) :: One or more outcomes that we are interested in.
Equally likely outcomes :: Outcomes that have the same chance, as with a fair die.
= P(E) = number of favourable outcomes ÷ number of all outcomes
= P(E) + P(not E) = 1
| Event | Probability |
|---|---|
| impossible | 0 |
| sure | 1 |
| any other | between 0 and 1 |
!! A probability is **never negative and never more than 1**. If you get 1.5, look for the mistake.
## Sample spaces to know
| Experiment | Outcomes | How many |
|---|---|---|
| One coin | H, T | 2 |
| Two coins | HH, HT, TH, TT | 4 |
| Three coins | HHH, HHT, HTH, THH, HTT, THT, TTH, TTT | 8 |
| One die | 1, 2, 3, 4, 5, 6 | 6 |
| Two dice | (1, 1), (1, 2), … (6, 6) | 36 |
%% 2**3 == 8; 6*6 == 36
**Two dice: how many ways for each sum?**
| Sum | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ways | 1 | 2 | 3 | 4 | 5 | 6 | 5 | 4 | 3 | 2 | 1 |
%% 1+2+3+4+5+6+5+4+3+2+1 == 36
## A pack of cards
52 cards: 26 red (hearts ♥, diamonds ♦) and 26 black (clubs ♣, spades ♠). Each suit has 13 cards.
Face cards :: The king, queen and jack of each suit: 12 in all. An ace is not a face card.
| Card | How many |
|---|---|
| aces (or any one number) | 4 |
| face cards | 12 |
| red face cards | 6 |
| black kings | 2 |
%% 3*4 == 12; 52/4 == 13
## Numbers to know
- **Prime:** 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. **1 is not prime**, and 2 is the only even prime.
- **Perfect squares:** 1, 4, 9, 16, 25, 36, 49.
- "At least 3" means 3 or more. "At most 3" means 3 or less.
## Solved sums
E: A die is thrown once. Find the probability of (a) a prime number, (b) a number more than 4, (c) a number less than 7.
S: (a) 2, 3, 5: 3 ÷ 6 = **1/2**
S: (b) 5, 6: 2 ÷ 6 = **1/3**
S: (c) all of them: 6 ÷ 6 = **1**
%% 3/6 == 1/2; 2/6 == 1/3

E: A card is drawn from a pack of 52. Find the probability that it is (a) a red king, (b) a face card, (c) neither a heart nor a king.
S: (a) 2 ÷ 52 = **1/26**
S: (b) 12 ÷ 52 = **3/13**
S: (c) Hearts 13, and 3 more kings: 16 cards out. 36 ÷ 52 = **9/13**
%% 2/52 == 1/26; 12/52 == 3/13; (52-16)/52 == 9/13

E: A bag has 4 red, 5 black and 6 white balls. One ball is drawn. Find the probability that it is (a) white, (b) not red.
S: Total = 15. (a) 6 ÷ 15 = **2/5**
S: (b) 1 − 4/15 = **11/15**
%% 6/15 == 2/5; 1-4/15 == 11/15

E: A bag has 6 red balls and some blue balls. The probability of a blue ball is twice that of a red one. How many blue balls are there?
S: Let there be x blue balls: x ÷ (x + 6) = 2 × 6 ÷ (x + 6), so x = **12**
%% 12/18 == 2*6/18

>> List the favourable outcomes in the answer, not just their number. Write the fraction in its simplest form.

Q2: Cards numbered 1 to 20 are in a box. Find the probability that a card drawn is a perfect square.
A: 1, 4, 9, 16: 4 ÷ 20 = **1/5**
%% 4/20 == 1/5
Q2: Two coins are tossed. Find the probability of at least one head.
A: HH, HT, TH: **3/4**
Q3: Two dice are thrown. Find the probability that (a) the sum is 8, (b) both numbers are the same.
A: (a) (2,6), (3,5), (4,4), (5,3), (6,2): **5/36**
A: (b) Six pairs: 6 ÷ 36 = **1/6**
%% 6/36 == 1/6
Q2: The probability that it rains today is 0.35. What is the probability that it does not?
A: 1 − 0.35 = **0.65**
%% 1-.35 == .65
Q2: A letter is chosen from the word PROBABILITY. Find the probability that it is a vowel.
A: 11 letters, vowels O, A, I, I: **4/11**
Q3: From a pack of 52 cards all the face cards are taken out. Then one card is drawn. Find the probability that it is an ace.
A: 40 cards are left, with 4 aces: 4 ÷ 40 = **1/10**
%% 4/40 == 1/10
