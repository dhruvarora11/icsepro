# Arithmetic and Geometric Progression
> In an A.P. you **add** the same number each time. In a G.P. you **multiply** by the same number each time. Each has one formula for the nth term and one for the sum.
## Arithmetic progression
Arithmetic progression (A.P.) :: A list of numbers in which the difference between any term and the one before it is always the same.
Common difference (d) :: Any term minus the term before it.
= $T_n = a + (n-1)d$ | a first term, d common difference, n number of the term
= $S_n = \dfrac{n}{2}[2a + (n-1)d]$ | sum of the first n terms
= $S_n = \dfrac{n}{2}(a + l)$ | l is the last term
- Three terms in A.P.: take **a − d, a, a + d**. Their sum is 3a.
- If a, b, c are in A.P., then 2b = a + c.
General term (Tₙ) :: The nth term, written with n in it. Put n = 1, 2, 3, … to get the terms.
- Tₙ = Sₙ − Sₙ₋₁.
- The same number may be added to or multiplied with every term; the list is still an A.P.
## Geometric progression
Geometric progression (G.P.) :: A list of numbers in which the ratio of any term to the one before it is always the same.
Common ratio (r) :: Any term divided by the term before it.
= $T_n = a\,r^{\,n-1}$ | a first term, r common ratio
= $S_n = \dfrac{a(r^n - 1)}{r - 1}$ | use it when r > 1
= $S_n = \dfrac{a(1 - r^n)}{1 - r}$ | use it when r < 1
- Three terms in G.P.: take **a/r, a, ar**. Their product is a³.
- If a, b, c are in G.P., then b² = ac.
- If r = 1, every term is the same and Sₙ = na.
!! Divide by the first term **before** you compare powers. 2 × 5ⁿ⁻¹ is **not** 10ⁿ⁻¹.
## Which one is it?
| List | Test | Kind |
|---|---|---|
| 5, 8, 11, 14 | 8 − 5 = 11 − 8 = 3 | A.P., d = 3 |
| 3, 6, 12, 24 | 6 ÷ 3 = 12 ÷ 6 = 2 | G.P., r = 2 |
| 20, 15, 10 | 15 − 20 = −5 | A.P., d = −5 |
| 27, −9, 3 | −9 ÷ 27 = −1/3 | G.P., r = −1/3 |
## Solved sums
E: The 4th term of an A.P. is 22 and the 15th term is 66. Find the first term, the common difference and the sum of the first 8 terms.
S: a + 3d = 22 and a + 14d = 66. Subtract: 11d = 44, so **d = 4** and **a = 10**
S: S₈ = 8/2 × [20 + 7 × 4] = 4 × 48 = **192**
%% 10+3*4 == 22; 10+14*4 == 66; 4*(20+28) == 192

E: How many terms of the A.P. 24, 21, 18, … must be taken so that their sum is 78?
S: n/2 × [48 − 3(n − 1)] = 78, so n(51 − 3n) = 156
S: n² − 17n + 52 = 0, so (n − 4)(n − 13) = 0 and **n = 4 or 13**
S: Both are right: terms 5 to 13 add up to 0.
%% 2*(48-9) == 78; 13/2*(48-36) == 78

E: Which term of the G.P. 2, 6, 18, … is 486?
S: 2 × 3ⁿ⁻¹ = 486, so 3ⁿ⁻¹ = 243 = 3⁵
S: n − 1 = 5, so it is the **6th term**.
%% 2*3**5 == 486

E: Three numbers in G.P. have a sum of 26 and a product of 216. Find them.
S: a/r × a × ar = 216, so a³ = 216 and a = 6
S: 6/r + 6 + 6r = 26, so 3r² − 10r + 3 = 0 and r = 3 or 1/3
S: The numbers are **2, 6, 18** (or 18, 6, 2).
%% 2+6+18 == 26; 2*6*18 == 216; 3*9-30+3 == 0

E: Find the sum of the first 10 terms of 1 + 2 + 4 + 8 + …
S: a = 1, r = 2: S₁₀ = (2¹⁰ − 1) ÷ (2 − 1) = **1023**
%% 2**10-1 == 1023

E: If Tₙ = 3n + 2, show that the list is an A.P. and find S₂₀.
S: T₁ = 5, T₂ = 8, T₃ = 11: the difference is always 3.
S: S₂₀ = 20/2 × [10 + 19 × 3] = 10 × 67 = **670**
%% 10*(10+57) == 670; sum(3*n+2 for n in range(1,21)) == 670

>> Write a, d (or r) and n before you use a formula. If two values of n come, check both.

Q2: Find the 20th term of the A.P. 7, 10, 13, …
A: 7 + 19 × 3 = **64**
%% 7+19*3 == 64
Q3: Find the sum of all natural numbers between 100 and 200 that are divisible by 4.
A: 104, 108, …, 196: a = 104, l = 196, d = 4, n = 24
A: S = 24/2 × (104 + 196) = **3600**
%% (196-104)/4+1 == 24; sum(range(104,197,4)) == 3600
Q3: The 4th term of a G.P. is 16 and the 7th term is 128. Find the first term and the common ratio.
A: ar³ = 16, ar⁶ = 128. Divide: r³ = 8, so **r = 2** and **a = 2**
%% 2*2**3 == 16; 2*2**6 == 128
Q3: The sum of three numbers in A.P. is 15 and their product is 80. Find them.
A: 3a = 15, so a = 5. (5 − d)5(5 + d) = 80 gives 25 − d² = 16, so d = ±3
A: The numbers are **2, 5, 8**.
%% 2+5+8 == 15; 2*5*8 == 80
Q2: Is 1/2, 1/4, 1/8, … an A.P. or a G.P.? Find its 6th term.
A: A G.P. with r = 1/2. T₆ = (1/2)⁶ = **1/64**
%% .5*.5**5 == 1/64
