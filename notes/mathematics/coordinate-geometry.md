# Coordinate Geometry
> A point is a pair of numbers, and a line is an equation. This chapter has three parts: reflection, the section formula, and the equation of a line.
## Reflection
Reflection :: The image of a point in a mirror line. The line is the perpendicular bisector of the line joining the point to its image.
Invariant point :: A point that does not move in a reflection, because it lies on the mirror line.
| Reflect (x, y) in | Image |
|---|---|
| x-axis (y = 0) | (x, **−y**) |
| y-axis (x = 0) | (**−x**, y) |
| the origin | (**−x, −y**) |
| the line x = a | (2a − x, y) |
| the line y = a | (x, 2a − y) |
```draw 300 200 Reflection of the point A(3, 2) in the axes and the origin
a 20 100 284 100 x
a 150 186 150 18 y
f.p 210 60 4
s.p 216 56 A (3, 2)
f.r 210 140 4
s.r 216 152 (3, −2)
f.b 90 60 4
n.b 86 56 (−3, 2)
f.n 90 140 4
n.n 86 152 (−3, −2)
d.g 210 60 210 140
d.g 210 60 90 60
d.g 210 60 90 140
```
- On the x-axis y = 0. On the y-axis x = 0.
- Points on the x-axis are invariant when you reflect in the x-axis.
E: Reflect (5, −2) in the line x = 2.
S: (2 × 2 − 5, −2) = **(−1, −2)**
%% 2*2-5 == -1
## Section and mid-point formula
= $P = \left(\dfrac{m_1x_2+m_2x_1}{m_1+m_2},\; \dfrac{m_1y_2+m_2y_1}{m_1+m_2}\right)$ | P divides A(x₁, y₁) and B(x₂, y₂) in the ratio m₁ : m₂
= $\text{Mid-point} = \left(\dfrac{x_1+x_2}{2},\; \dfrac{y_1+y_2}{2}\right)$
= $\text{Centroid} = \left(\dfrac{x_1+x_2+x_3}{3},\; \dfrac{y_1+y_2+y_3}{3}\right)$ | where the medians of a triangle meet
```draw 300 70 P divides AB in the ratio m1 to m2
l 30 40 270 40
f.k 30 40 4
f.p 126 40 4
f.k 270 40 4
t 30 26 A
t 126 26 P
t 270 26 B
t.p 78 58 m₁
t.p 198 58 m₂
```
m₁ goes with the **far** point B, m₂ with A. They cross over.
If you have to find the ratio, take it as **k : 1**.
E: Find the point that divides A(2, −4) and B(7, 6) in the ratio 2 : 3.
S: x = (2 × 7 + 3 × 2) ÷ 5 = 4, y = (2 × 6 + 3 × (−4)) ÷ 5 = 0
S: The point is **(4, 0)**. It lies on the x-axis.
%% (14+6)/5 == 4; (12-12)/5 == 0

E: In what ratio does the y-axis divide the line joining A(−4, 3) and B(8, 6)?
S: Let the ratio be k : 1. On the y-axis x = 0: (8k − 4) ÷ (k + 1) = 0, so k = 1/2
S: The ratio is **1 : 2**.
%% 8*.5-4 == 0
## Slope
Slope (gradient, m) :: The number that tells how steep a line is: tan θ, where θ is the angle with the positive direction of the x-axis.
= $m = \tan\theta = \dfrac{y_2 - y_1}{x_2 - x_1}$
| Line | Slope |
|---|---|
| parallel to the x-axis | 0 |
| parallel to the y-axis | not defined |
| leaning up to the right | positive |
| leaning down to the right | negative |
!! **Parallel lines: m₁ = m₂. Perpendicular lines: m₁ × m₂ = −1.**
Three points A, B, C lie on one line (**collinear**) if slope of AB = slope of BC.
## Equation of a line
= y = mx + c | m slope, c y-intercept (where the line cuts the y-axis)
= y − y₁ = m(x − x₁) | when a point and the slope are known
y-intercept (c) :: The value of y at the point where the line cuts the y-axis.
Centroid :: The point where the three medians of a triangle meet.
- From two points: find m first, then use the second form.
- To find m from an equation like 3x + 2y = 6, make y the subject: y = −(3/2)x + 3, so m = −3/2 and c = 3.
- A point is on a line if its coordinates fit the equation.
## Solved sums
E: Find the equation of the line through (3, −2) that is perpendicular to 3x + 2y = 6.
S: Slope of the given line = −3/2. So the slope of the new line = 2/3
S: y + 2 = (2/3)(x − 3), so 3y + 6 = 2x − 6
S: **2x − 3y = 12**
%% -3/2*2/3 == -1; 2*3-3*(-2) == 12

E: A(1, 5), B(−2, 1) and C(6, 3) are the corners of a triangle. Find the equations of (a) the median through A, (b) the altitude through A.
S: (a) Mid-point of BC = (2, 2). Slope = (2 − 5) ÷ (2 − 1) = −3
S: y − 5 = −3(x − 1), so **y = −3x + 8**
S: (b) Slope of BC = (3 − 1) ÷ (6 + 2) = 1/4. Slope of the altitude = −4
S: y − 5 = −4(x − 1), so **y = −4x + 9**
%% (2-5)/(2-1) == -3; -3*1+8 == 5; (3-1)/8*-4 == -1; -4+9 == 5

E: The line joining (2, a) and (3, 1) is parallel to y = 4x − 7. Find a.
S: (1 − a) ÷ (3 − 2) = 4, so 1 − a = 4 and **a = −3**
%% (1+3)/1 == 4

>> A median goes to the **mid-point** of the opposite side. An altitude is **perpendicular** to it. Draw a rough sketch before you start.

Q2: Write the image of (−4, 3) in (a) the x-axis, (b) the origin.
A: (a) (−4, −3). (b) (4, −3).
Q3: The mid-point of the line joining (2, p) and (q, 6) is (5, 4). Find p and q.
A: (2 + q)/2 = 5, so **q = 8**. (p + 6)/2 = 4, so **p = 2**.
%% (2+8)/2 == 5; (2+6)/2 == 4
Q3: Find the equation of the line through (−1, 3) and (4, −2).
A: Slope = (−2 − 3) ÷ (4 + 1) = −1
A: y − 3 = −1(x + 1), so **x + y = 2**
%% (-2-3)/5 == -1; -1+3 == 2; 4-2 == 2
Q3: Find k if the lines 2x − 3y = 5 and kx + 2y = 7 are perpendicular.
A: Slopes: 2/3 and −k/2. Their product: −k/3 = −1, so **k = 3**
%% 2/3*(-3/2) == -1
Q3: Two corners of a triangle are (4, −3) and (−9, 7), and its centroid is (1, 4). Find the third corner.
A: (4 − 9 + x)/3 = 1, so x = 8. (−3 + 7 + y)/3 = 4, so y = 8
A: The corner is **(8, 8)**.
%% (4-9+8)/3 == 1; (-3+7+8)/3 == 4
Q2: A line makes 45° with the positive x-axis and cuts the y-axis at −3. Write its equation.
A: m = tan 45° = 1, so **y = x − 3**
