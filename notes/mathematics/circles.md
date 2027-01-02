# Circles
> About ten facts do all the work in this chapter. A question mixes three or four of them. Mark every angle on the figure and write the reason in brackets.
## Words
Chord :: A line that joins two points of a circle.
Tangent :: A line that touches a circle at only one point.
Secant :: A line that cuts a circle at two points.
Cyclic quadrilateral :: A quadrilateral whose four corners lie on one circle.
Segment :: A part of a circle cut off by a chord. The bigger part is the major segment.
## Angles in a circle
```draw 320 176 The angle at the centre and the angles in the same segment
c 80 76 58
l 32.5 109.3 80 76
l 127.5 109.3 80 76
l.p 32.5 109.3 90.1 18.9
l.p 127.5 109.3 90.1 18.9
f.k 80 76 3
t 80 94 2x
t.p 88 44 x
t 92 74 O
t 80 158 angle at the centre
c 240 76 58
l.p 189.8 105 211 25.8
l.p 290.2 105 211 25.8
l.r 189.8 105 273.3 28.5
l.r 290.2 105 273.3 28.5
l 189.8 105 290.2 105
t.p 217 50 x
t.r 268 52 x
t 240 158 same segment
```
| Fact | Reason to write |
|---|---|
| The angle at the centre is **twice** the angle at the circle on the same arc | (angle at centre = 2 × angle at circumference) |
| Angles in the same segment are **equal** | (angles in the same segment) |
| The angle in a semicircle is **90°** | (angle in a semicircle) |
```draw 320 176 The angle in a semicircle and a cyclic quadrilateral
c 80 76 58
l 22 76 138 76
l.p 22 76 107.2 24.8
l.p 138 76 107.2 24.8
f.k 80 76 3
t.p 100 48 90°
t 80 94 O
t 80 158 angle in a semicircle
c 240 76 58
z.p 206.7 28.5 187.4 100.5 285.7 111.7 284.4 38.7
t.p 214 50 x
t.r 256 98 180° − x
t 240 158 cyclic quadrilateral
```
## Cyclic quadrilaterals
!! **Opposite angles add up to 180°.** The exterior angle is equal to the opposite interior angle.
To prove that four points lie on one circle, show that a pair of opposite angles adds up to 180°, or that two angles on the same side of a line are equal.
## Tangents
```draw 320 190 Two tangents from an outside point, and the alternate segment
c 70 90 46
l.p 87.2 47.3 192 90
l.p 87.2 132.7 192 90
l 70 90 87.2 47.3
l 70 90 87.2 132.7
d.g 70 90 192 90
t 58 94 O
t 90 38 A
t 90 150 B
t 200 94 P
t 90 176 PA = PB
c 264 84 42
l.r 214 126 316 126
l.p 264 126 296.2 57
l.p 296.2 57 223.4 73.1
l.p 223.4 73.1 264 126
t.r 284 119 x
t.r 238 84 x
t 264 142 T
t 264 176 alternate segment
```
| Fact | Reason to write |
|---|---|
| The radius to the point of contact is **perpendicular** to the tangent | (radius ⊥ tangent) |
| Two tangents from an outside point are **equal** | (tangents from an external point) |
| The angle between a tangent and a chord = the angle in the **alternate segment** | (alternate segment theorem) |
| If two circles touch, the point of contact lies on the line of centres | (line of centres) |

From △OAP with two tangents: ∠AOB + ∠APB = 180°, and OP bisects both angles.
- Circles that touch outside: distance between the centres = R + r. Inside: R − r.
## Lengths
```draw 320 170 Chords cutting inside, chords cutting outside, and a tangent with a secant
c 56 66 44
l.p 17.9 44 97.3 81
l.r 78 27.9 27.7 99.7
t 10 46 A
t 106 86 B
t 82 20 C
t 22 110 D
t 62 54 P
t 56 134 PA × PB =;PC × PD
c 226 70 40
l.p 130 104 263.6 83.7
l.r 130 104 198.9 40.6
t 121 110 P
t 190 34 T
t 190.2 109.2 A
t 273.6 91.7 B
t 224 138 PT² = PA × PB
```
= PA × PB = PC × PD | two chords AB and CD that cut at P, inside or outside the circle
= PT² = PA × PB | PT is a tangent, PAB a secant
Measure **every length from P**. PB is the whole length from P to the far point.
## Solved sums
E: O is the centre and ∠AOB = 110°. C is on the major arc and D is on the minor arc. Find ∠ACB and ∠ADB.
S: ∠ACB = 110° ÷ 2 = **55°** (angle at centre = 2 × angle at circumference)
S: ∠ADB = 180° − 55° = **125°** (opposite angles of a cyclic quadrilateral)
%% 110/2 == 55; 180-55 == 125

E: PA and PB are tangents to a circle with centre O. ∠APB = 50°. Find ∠AOB and ∠OAB.
S: ∠OAP = ∠OBP = 90° (radius ⊥ tangent)
S: ∠AOB = 360° − 90° − 90° − 50° = **130°**
S: OA = OB, so ∠OAB = (180° − 130°) ÷ 2 = **25°**
%% 360-180-50 == 130; (180-130)/2 == 25

E: PT is a tangent and PAB is a secant. PA = 4 cm and AB = 12 cm. Find PT.
S: PB = 4 + 12 = 16 cm
S: PT² = 4 × 16 = 64, so PT = **8 cm**
%% sqrt(4*16) == 8

E: Three circles with centres A, B and C touch each other outside. AB = 10 cm, BC = 8 cm and CA = 6 cm. Find their radii.
S: x + y = 10, y + z = 8, z + x = 6. Add: x + y + z = 12
S: **x = 4 cm, y = 6 cm, z = 2 cm**
%% 4+6 == 10; 6+2 == 8; 2+4 == 6

>> A diameter in the figure? Think of 90°. A tangent? Think of 90° at the radius and of the alternate segment. A radius? Look for an isosceles triangle.

Q2: ABCD is a cyclic quadrilateral with ∠A = 75°. Find ∠C. Give the reason.
A: ∠C = 180° − 75° = **105°** (opposite angles of a cyclic quadrilateral).
Q3: AB is a diameter of a circle and C is a point on it. ∠CAB = 34°. Find ∠ABC.
A: ∠ACB = 90° (angle in a semicircle)
A: ∠ABC = 180° − 90° − 34° = **56°**
%% 180-90-34 == 56
Q2: Two chords AB and CD cut at P inside a circle. AP = 6 cm, PB = 4 cm and CP = 3 cm. Find PD.
A: 6 × 4 = 3 × PD, so PD = **8 cm**
%% 24/3 == 8
Q3: A tangent at T makes an angle of 62° with the chord TA. B is a point in the alternate segment. Find ∠TBA. O is the centre: find ∠TOA.
A: ∠TBA = **62°** (alternate segment theorem)
A: ∠TOA = 2 × 62° = **124°** (angle at centre)
%% 2*62 == 124
Q3: From a point 13 cm from the centre of a circle, a tangent of 12 cm is drawn. Find the radius.
A: The radius is perpendicular to the tangent: r² = 13² − 12² = 25, so r = **5 cm**
%% sqrt(169-144) == 5
Q2: Two circles with radii 7 cm and 3 cm touch inside. How far apart are their centres?
A: 7 − 3 = **4 cm**
