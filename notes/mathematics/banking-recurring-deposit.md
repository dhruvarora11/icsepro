# Banking (Recurring Deposit)
> In a recurring deposit you put the same amount into the bank every month. There are only two formulas. Most marks are lost by using years in place of months.
## What it is
Recurring deposit (R.D.) :: An account in which a fixed sum is put in every month for a fixed time. It earns interest, and all the money comes back together at the end.
Maturity value :: The whole amount the bank pays at the end: all the deposits and the interest.
Maturity period :: The time for which the account runs, such as 2 years.
## The two formulas
= $I = P \times \dfrac{n(n+1)}{2 \times 12} \times \dfrac{r}{100}$ | I interest, P money put in every month, n number of **months**, r rate in % per year
= $MV = P \times n + I$ | MV maturity value
!! **n is the number of months.** 2 years means n = 24. 1½ years means n = 18.
**Why n(n + 1) ÷ 2?** The first deposit earns interest for n months, the next for n − 1 months, and the last for 1 month. n + (n − 1) + … + 1 = n(n + 1) ÷ 2. So it is the same as P kept for that many months, and 12 changes months into years.
%% sum(range(1,25)) == 24*25/2
| Time | n | n(n + 1) ÷ 24 |
|---|---|---|
| 1 year | 12 | 6.5 |
| 1½ years | 18 | 14.25 |
| 2 years | 24 | 25 |
| 2½ years | 30 | 38.75 |
| 3 years | 36 | 55.5 |
%% 12*13/24 == 6.5; 18*19/24 == 14.25; 24*25/24 == 25; 30*31/24 == 38.75; 36*37/24 == 55.5
## The four kinds of question
| You have to find | How |
|---|---|
| Interest or maturity value | put the numbers in |
| P | write I in terms of P, then P × n + I = MV |
| r | find I = MV − P × n, then solve for r |
| n | a quadratic equation comes; take the positive answer |
## Solved sums
E: Meera puts ₹800 every month into a recurring deposit for 2 years at 6% per year. Find the interest and the maturity value.
S: P = 800, n = 24, r = 6
S: I = 800 × (24 × 25) ÷ 24 × 6 ÷ 100 = 800 × 25 × 0.06 = **₹1,200**
S: MV = 800 × 24 + 1,200 = 19,200 + 1,200 = **₹20,400**
%% 800*24*25/24*6/100 == 1200; 800*24+1200 == 20400

E: Arun puts ₹1,200 every month into a recurring deposit for 3 years and gets ₹48,195 at the end. Find the rate of interest.
S: Money put in = 1,200 × 36 = ₹43,200, so I = 48,195 − 43,200 = ₹4,995
S: 4,995 = 1,200 × (36 × 37) ÷ 24 × r ÷ 100 = 666 r
S: r = 4,995 ÷ 666 = **7.5% per year**
%% 1200*36 == 43200; 1200*36*37/24/100 == 666; 4995/666 == 7.5

E: The maturity value of a recurring deposit for 2 years at 8% is ₹13,000. Find the monthly instalment.
S: I = P × (24 × 25) ÷ 24 × 8 ÷ 100 = 2P
S: MV = 24P + 2P = 26P = 13,000, so P = **₹500**
%% 25*8/100 == 2; 13000/26 == 500

E: Reena puts ₹2,000 every month at 10% per year and gets ₹83,100 at the end. For how long did the account run?
S: $2000n + 2000 \times \dfrac{n(n+1)}{24} \times \dfrac{10}{100} = 83100$
S: $2000n + \dfrac{25n(n+1)}{3} = 83100$, so n² + 241n − 9972 = 0
S: (n − 36)(n + 277) = 0, so n = 36 months = **3 years**
%% 2000*36+2000*36*37/24*.1 == 83100; 36**2+241*36-9972 == 0

>> Write P, n and r in the first line. If the time is in years, change it into months there.
Instalment :: The fixed sum put in every month.
Rate of interest :: The interest on ₹100 for one year.

Q3: Karan puts ₹600 a month into a recurring deposit for 20 months at 10% per year. Find the interest and the maturity value.
A: I = 600 × (20 × 21) ÷ 24 × 10 ÷ 100 = **₹1,050**
A: MV = 600 × 20 + 1,050 = **₹13,050**
%% 600*20*21/24*.1 == 1050; 12000+1050 == 13050
Q3: A recurring deposit of ₹1,000 a month for 2 years earns ₹1,500 as interest. Find the rate.
A: 1,500 = 1,000 × 25 × r ÷ 100 = 250 r, so r = **6%**
%% 1000*25*6/100 == 1500
Q3: The interest on a recurring deposit for 1 year at 8% is ₹1,040. Find the monthly instalment.
A: 1,040 = P × 6.5 × 0.08 = 0.52 P, so P = **₹2,000**
%% 2000*6.5*.08 == 1040
Q4: Nita puts ₹400 every month for 3 years and gets ₹16,176. Find (a) the interest, (b) the rate.
A: (a) 16,176 − 400 × 36 = 16,176 − 14,400 = **₹1,776**
A: (b) 1,776 = 400 × 55.5 × r ÷ 100 = 222 r, so r = **8%**
%% 16176-14400 == 1776; 400*55.5*8/100 == 1776
Q1: What does n stand for in the formula for interest on a recurring deposit?
A: The number of months.
