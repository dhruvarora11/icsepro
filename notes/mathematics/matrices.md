# Matrices
> A matrix is a block of numbers in rows and columns. Adding is easy. Multiplying is **rows by columns**. Nearly every mark here is for careful arithmetic.
## The words
Matrix :: A set of numbers arranged in rows and columns inside brackets.
Order :: The number of rows × the number of columns, in that order.
Row matrix :: A matrix with only one row, like $\begin{bmatrix}2&5\end{bmatrix}$, order 1 × 2.
Column matrix :: A matrix with only one column, like $\begin{bmatrix}2\\5\end{bmatrix}$, order 2 × 1.
Null (zero) matrix :: A matrix in which every number is 0.
Identity (unit) matrix :: A square matrix with 1 on the main diagonal and 0 everywhere else. $I = \begin{bmatrix}1&0\\0&1\end{bmatrix}$
Two matrices are **equal** only if they have the same order and the same numbers in the same places.
## Adding, subtracting, multiplying by a number
Only matrices of the **same order** can be added or subtracted. Work place by place.
$$\begin{bmatrix}1&2\\3&4\end{bmatrix} + \begin{bmatrix}5&0\\-1&2\end{bmatrix} = \begin{bmatrix}6&2\\2&6\end{bmatrix} \qquad 3\begin{bmatrix}1&2\\3&4\end{bmatrix} = \begin{bmatrix}3&6\\9&12\end{bmatrix}$$
## Multiplying two matrices
!! A × B is possible only if **columns of A = rows of B**. An m × **n** matrix times an **n** × p matrix gives an m × p matrix.
```draw 320 88 The inner numbers must match and the outer numbers give the order
q.p 30 14 90 30
t 75 34 2 × 2
q.p 150 14 90 30
t 195 34 2 × 1
t 135 34 ×
p.r M92 48V58H178V48
t.r 135 76 same: can multiply
t.b 276 30 answer;2 × 1
```
Take a **row** of the first and a **column** of the second. Multiply number by number and add.
= $\begin{bmatrix}a&b\\c&d\end{bmatrix}\begin{bmatrix}p&q\\r&s\end{bmatrix} = \begin{bmatrix}ap+br & aq+bs\\cp+dr & cq+ds\end{bmatrix}$ | rows by columns
- **AB is usually not equal to BA.**
- **A² means A × A.** It does not mean squaring each number.
- AI = IA = A. So you can write 5I in place of 5 when you add a number to a matrix.
- AB = 0 does not mean that A = 0 or B = 0.
## Solved sums
E: $A = \begin{bmatrix}2&1\\0&-1\end{bmatrix}$ and $B = \begin{bmatrix}1&3\\-2&4\end{bmatrix}$. Find AB and A².
S: $AB = \begin{bmatrix}2-2 & 6+4\\0+2 & 0-4\end{bmatrix} = \begin{bmatrix}0&10\\2&-4\end{bmatrix}$
S: $A^2 = \begin{bmatrix}4+0 & 2-1\\0+0 & 0+1\end{bmatrix} = \begin{bmatrix}4&1\\0&1\end{bmatrix}$
%% 2*1+1*(-2) == 0; 2*3+1*4 == 10; -1*-2 == 2; -1*4 == -4; 2*1+1*(-1) == 1

E: $A = \begin{bmatrix}3&1\\-1&2\end{bmatrix}$. Show that A² − 5A + 7I = 0.
S: $A^2 = \begin{bmatrix}9-1 & 3+2\\-3-2 & -1+4\end{bmatrix} = \begin{bmatrix}8&5\\-5&3\end{bmatrix}$
S: $5A = \begin{bmatrix}15&5\\-5&10\end{bmatrix}, \quad 7I = \begin{bmatrix}7&0\\0&7\end{bmatrix}$
S: $A^2 - 5A + 7I = \begin{bmatrix}8-15+7 & 5-5+0\\-5+5+0 & 3-10+7\end{bmatrix} = \begin{bmatrix}0&0\\0&0\end{bmatrix}$
%% 8-15+7 == 0; 3-10+7 == 0

E: Find x and y if $\begin{bmatrix}2&x\\0&1\end{bmatrix}\begin{bmatrix}3\\4\end{bmatrix} = \begin{bmatrix}14\\y\end{bmatrix}$.
S: 6 + 4x = 14, so **x = 2**. And 0 + 4 = y, so **y = 4**.
%% 6+4*2 == 14

E: $M \times \begin{bmatrix}3&0\\0&2\end{bmatrix} = \begin{bmatrix}6&8\end{bmatrix}$. Write the order of M and find M.
S: M has 2 columns (to match) and 1 row (as the answer has). Order **1 × 2**.
S: Let M = [a b]. Then [3a 2b] = [6 8], so a = 2, b = 4 and **M = [2 4]**.
%% 3*2 == 6; 2*4 == 8

>> Write the order under each matrix before you multiply. Write the middle step with the sums in it: marks are given for it.

Q2: $A = \begin{bmatrix}1&2\\3&0\end{bmatrix}$, $B = \begin{bmatrix}4&-1\\2&5\end{bmatrix}$. Find 2A − B.
A: $\begin{bmatrix}2-4 & 4+1\\6-2 & 0-5\end{bmatrix} = \begin{bmatrix}-2&5\\4&-5\end{bmatrix}$
Q3: If $A = \begin{bmatrix}1&2\\2&1\end{bmatrix}$, find A² − 2A.
A: $A^2 = \begin{bmatrix}5&4\\4&5\end{bmatrix}$
A: $A^2 - 2A = \begin{bmatrix}5-2 & 4-4\\4-4 & 5-2\end{bmatrix} = \begin{bmatrix}3&0\\0&3\end{bmatrix}$
%% 1+4 == 5; 2+2 == 4
Q1: A is a 2 × 3 matrix and B is a 3 × 1 matrix. What is the order of AB?
A: 2 × 1
Q3: Find x and y if $\begin{bmatrix}x&3\\1&y\end{bmatrix}\begin{bmatrix}2\\1\end{bmatrix} = \begin{bmatrix}11\\7\end{bmatrix}$.
A: 2x + 3 = 11, so **x = 4**. 2 + y = 7, so **y = 5**.
%% 2*4+3 == 11; 2+5 == 7
Q3: $A = \begin{bmatrix}2&0\\-1&7\end{bmatrix}$. Find k if A² = 9A + kI.
A: $A^2 = \begin{bmatrix}4&0\\-9&49\end{bmatrix}$, $9A = \begin{bmatrix}18&0\\-9&63\end{bmatrix}$
A: 4 = 18 + k and 49 = 63 + k, so **k = −14**
%% 4-18 == -14; 49-63 == -14; -2-7 == -9
