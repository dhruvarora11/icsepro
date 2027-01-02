# Factorisation of Polynomials
> Two theorems let you find a remainder without dividing, and find a factor by trying small numbers. In this chapter the degree is never more than 3.
## The two theorems
Polynomial :: An expression with powers of x that are whole numbers, such as 2x³ − 3x² + 5.
Remainder theorem :: When a polynomial f(x) is divided by x − a, the remainder is f(a).
Factor theorem :: x − a is a factor of f(x) if f(a) = 0. And if f(a) = 0, then x − a is a factor.
| Divided by | Put x = |
|---|---|
| x − 3 | 3 |
| x + 2 | −2 |
| 2x − 1 | 1/2 |
| 3x + 2 | −2/3 |
!! Put the divisor equal to 0 and solve for x. That is the number to put in the polynomial.
## Finding a remainder
E: Find the remainder when 2x³ − 3x² + 7x − 8 is divided by x − 1.
S: f(1) = 2 − 3 + 7 − 8 = **−2**
%% 2-3+7-8 == -2
## Finding an unknown letter
E: x − 2 is a factor of 2x³ − x² + kx − 6. Find k.
S: f(2) = 0: 16 − 4 + 2k − 6 = 0, so 2k = −6 and **k = −3**
%% 16-4+2*(-3)-6 == 0

E: When x³ + ax² + bx + 6 is divided by x − 3 the remainder is 3, and x − 2 is a factor. Find a and b.
S: f(3) = 3: 27 + 9a + 3b + 6 = 3, so 3a + b = −10
S: f(2) = 0: 8 + 4a + 2b + 6 = 0, so 2a + b = −7
S: Subtract: **a = −3**, and then **b = −1**
%% 27+9*(-3)+3*(-1)+6 == 3; 8+4*(-3)+2*(-1)+6 == 0

**What must be added or subtracted?**
- To make it exactly divisible, **subtract the remainder**.
- Or **add** the remainder with its sign changed.
## Factorising completely
=> try f(1), f(−1), f(2), … | one of them is 0: a factor | divide by it | factorise the quadratic | write all the factors together
Try only the numbers that divide the constant term.
E: Factorise x³ − 7x + 6 completely.
S: f(1) = 1 − 7 + 6 = 0, so x − 1 is a factor.
S: Divide (write 0x² for the missing power):
```text
           x² +  x − 6
       ────────────────────
x − 1 ) x³ + 0x² − 7x + 6
        x³ −  x²
        ─────────
              x² − 7x
              x² −  x
              ─────────
                 − 6x + 6
                 − 6x + 6
                 ─────────
                        0
```
S: x² + x − 6 = (x + 3)(x − 2)
S: So x³ − 7x + 6 = **(x − 1)(x + 3)(x − 2)**
%% (5-1)*(5+3)*(5-2) == 125-35+6

E: Show that 2x + 3 is a factor of 2x³ + 5x² − x − 6, and factorise it completely.
S: 2x + 3 = 0 gives x = −3/2
S: f(−3/2) = 2 × (−27/8) + 5 × 9/4 + 3/2 − 6 = −6.75 + 11.25 + 1.5 − 6 = 0. So it is a factor.
S: Dividing: 2x³ + 5x² − x − 6 = (2x + 3)(x² + x − 2)
S: = **(2x + 3)(x + 2)(x − 1)**
%% 2*(-1.5)**3+5*1.5**2+1.5-6 == 0; (2*4+3)*(4+2)*(4-1) == 2*64+5*16-4-6

E: What number must be subtracted from 2x³ − 5x² + 5x so that the result has 2x − 3 as a factor?
S: f(3/2) = 2 × 27/8 − 5 × 9/4 + 15/2 = 6.75 − 11.25 + 7.5 = 3
S: Subtract the remainder: **3**
%% 2*1.5**3-5*1.5**2+5*1.5 == 3

Remainder :: What is left after division. Dividend = divisor × quotient + remainder.
Degree :: The highest power of x in a polynomial. Here it is never more than 3.
>> End with one line that shows **all the factors multiplied together**. Do not stop at (x − 1)(x² + x − 6).

Q2: Find the remainder when x³ + 3x² − 5x + 4 is divided by x + 2.
A: f(−2) = −8 + 12 + 10 + 4 = **18**
%% -8+12+10+4 == 18
Q3: x + 1 is a factor of x³ + kx² − 5x − 6. Find k.
A: f(−1) = −1 + k + 5 − 6 = 0, so **k = 2**
%% -1+2+5-6 == 0
Q4: Use the factor theorem to factorise x³ + 2x² − 5x − 6 completely.
A: f(−1) = −1 + 2 + 5 − 6 = 0, so x + 1 is a factor.
A: Dividing gives x² + x − 6 = (x + 3)(x − 2)
A: So it is **(x + 1)(x + 3)(x − 2)**
%% (5+1)*(5+3)*(5-2) == 125+50-25-6
Q3: When 2x³ − 9x² + 10x − p is divided by x + 1, the remainder is −24. Find p.
A: f(−1) = −2 − 9 − 10 − p = −24
A: −21 − p = −24, so **p = 3**
%% -2-9-10-3 == -24
Q3: The polynomials ax³ + 3x² − 9 and 2x³ + 4x + a leave the same remainder when divided by x + 3. Find a.
A: First: −27a + 27 − 9 = 18 − 27a. Second: −54 − 12 + a = a − 66
A: 18 − 27a = a − 66, so 28a = 84 and **a = 3**
%% 18-27*3 == 3-66
