# Trigonometry
> Two parts: proving identities, and heights and distances. For the first, change everything to sin and cos. For the second, draw the figure and choose tan, sin or cos.
## Ratios
```draw 300 146 A right-angled triangle with its sides named from the angle A
z 60 120 230 120 230 26
r.g 220 110 10 10
t 88 114 A
t.p 262 76 opposite
t.r 145 138 adjacent
t.b 124 64 hypotenuse
```
= sin A = opposite ÷ hypotenuse, cosec A = 1 ÷ sin A
= cos A = adjacent ÷ hypotenuse, sec A = 1 ÷ cos A
= tan A = opposite ÷ adjacent = sin A ÷ cos A, cot A = 1 ÷ tan A
| A | 0° | 30° | 45° | 60° | 90° |
|---|---|---|---|---|---|
| sin | 0 | 1/2 | 1/√2 | √3/2 | 1 |
| cos | 1 | √3/2 | 1/√2 | 1/2 | 0 |
| tan | 0 | 1/√3 | 1 | √3 | not defined |
%% sin(30) == .5; cos(60) == .5; tan(45) == 1; sin(60) ~= sqrt(3)/2
Hypotenuse :: The longest side of a right-angled triangle, opposite the right angle.
Complementary angles :: Two angles that add up to 90°. sin A = cos (90° − A).
√2 = 1.414, √3 = 1.732.
## Identities
Trigonometric identity :: An equation with trigonometric ratios that is true for every value of the angle.
= sin² A + cos² A = 1 | so 1 − sin² A = cos² A and 1 − cos² A = sin² A
= 1 + tan² A = sec² A | so sec² A − tan² A = 1
= 1 + cot² A = cosec² A | so cosec² A − cot² A = 1
**Ways that work:**
1. Start from the harder side. Do not move terms from one side to the other.
2. Change tan, cot, sec and cosec into sin and cos.
3. Take a common denominator.
4. See 1 − cos A below? Multiply top and bottom by 1 + cos A.
5. Look for a² − b², a³ + b³ or a³ − b³.
## Two proofs
E: Prove that $\dfrac{\sin A}{1+\cos A} + \dfrac{1+\cos A}{\sin A} = 2\,\text{cosec}\,A$.
S: Left = $\dfrac{\sin^2 A + (1+\cos A)^2}{\sin A(1+\cos A)}$
S: = $\dfrac{\sin^2 A + 1 + 2\cos A + \cos^2 A}{\sin A(1+\cos A)}$
S: = $\dfrac{2 + 2\cos A}{\sin A(1+\cos A)}$, as sin² A + cos² A = 1
S: = $\dfrac{2(1+\cos A)}{\sin A(1+\cos A)} = \dfrac{2}{\sin A}$ = 2 cosec A = right
%% sin(40)/(1+cos(40))+(1+cos(40))/sin(40) ~= 2/sin(40)

E: Prove that (cosec A − sin A)(sec A − cos A)(tan A + cot A) = 1.
S: cosec A − sin A = $\dfrac{1-\sin^2 A}{\sin A} = \dfrac{\cos^2 A}{\sin A}$
S: sec A − cos A = $\dfrac{1-\cos^2 A}{\cos A} = \dfrac{\sin^2 A}{\cos A}$
S: tan A + cot A = $\dfrac{\sin^2 A+\cos^2 A}{\sin A\cos A} = \dfrac{1}{\sin A\cos A}$
S: Product = $\dfrac{\cos^2 A}{\sin A} \times \dfrac{\sin^2 A}{\cos A} \times \dfrac{1}{\sin A\cos A}$ = **1** = right
%% (1/sin(25)-sin(25))*(1/cos(25)-cos(25))*(tan(25)+1/tan(25)) ~= 1
## Heights and distances
Angle of elevation :: The angle between the level line from the eye and the line of sight to an object above.
Angle of depression :: The angle between the level line from the eye and the line of sight to an object below.
```draw 320 160 Angles of elevation and depression
l 20 140 150 140
l 130 140 130 40
l.p 20 140 130 40
t.p 52 134 θ
t 76 158 elevation
l.g 190 40 312 40
l 190 40 190 140
l 190 140 312 140
l.p 190 40 300 140
t.p 226 54 θ
t.p 268 134 θ
t 250 158 depression
```
^ The angle of depression from the top is equal to the angle of elevation from the bottom (alternate angles).
!! In heights and distances you nearly always need **tan = opposite ÷ adjacent**.
E: From a point 40 m from the foot of a tower, the angle of elevation of its top is 60°. Find the height.
S: tan 60° = h ÷ 40, so h = 40 × 1.732 = **69.28 m**
%% 40*tan(60) ~= 69.28

E: From the top of a cliff 80 m high, the angles of depression of two boats in line with it, on the same side, are 30° and 45°. How far apart are the boats?
S: Near boat: tan 45° = 80 ÷ x, so x = 80 m
S: Far boat: tan 30° = 80 ÷ y, so y = 80 × 1.732 = 138.56 m
S: Distance = 138.56 − 80 = **58.56 m**
%% 80/tan(30)-80 ~= 58.56

E: The angle of elevation of the top of a tower from a point is 30°. After walking 50 m towards it, the angle is 60°. Find the height.
S: Let the nearer distance be x. Then h = x√3, and h = (x + 50) ÷ √3
S: 3x = x + 50, so x = 25 and h = 25 × 1.732 = **43.3 m**
%% 25*tan(60) ~= 43.3; 75*tan(30) ~= 43.3
## Using the tables
- For an angle like 32° 24′, find the row 32° and the column 24′ (or 18′ and the difference for 6′).
- For **sin and tan add** the mean difference. For **cos subtract** it.
- Copy all four decimal places. Round only the answer.
>> Draw the figure, mark the angles and name the unknown. If somebody's height is given (say 1.5 m), add it at the end.

Q3: Prove that (1 + tan² A) ÷ (1 + cot² A) = tan² A.
A: Left = sec² A ÷ cosec² A
A: = sin² A ÷ cos² A = tan² A = right
%% (1+tan(35)**2)/(1+1/tan(35)**2) ~= tan(35)**2
Q3: A man 1.5 m tall stands 28.5 m from a chimney. The angle of elevation of its top from his eyes is 45°. Find the height of the chimney.
A: tan 45° = h ÷ 28.5, so h = 28.5 m
A: Height of the chimney = 28.5 + 1.5 = **30 m**
%% 28.5*tan(45)+1.5 == 30
Q3: Prove that $\sqrt{\dfrac{1-\cos A}{1+\cos A}}$ = cosec A − cot A.
A: Multiply top and bottom by 1 − cos A: $\sqrt{\dfrac{(1-\cos A)^2}{1-\cos^2 A}} = \dfrac{1-\cos A}{\sin A}$
A: = 1/sin A − cos A/sin A = cosec A − cot A
%% sqrt((1-cos(50))/(1+cos(50))) ~= 1/sin(50)-cos(50)/sin(50)
Q3: A ladder 10 m long leans on a wall and makes 60° with the ground. How high does it reach?
A: sin 60° = h ÷ 10, so h = 10 × 0.866 = **8.66 m**
%% 10*sin(60) ~= 8.66
Q4: From a window 60 m above the ground, the angle of elevation of the top of a tower is 30° and the angle of depression of its foot is 45°. Find the height of the tower.
A: Distance: tan 45° = 60 ÷ d, so d = 60 m
A: Part above the window = 60 × tan 30° = 34.64 m
A: Height = 60 + 34.64 = **94.64 m**
%% 60+60*tan(30) ~= 94.64
