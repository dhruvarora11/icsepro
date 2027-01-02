# Constructions
> Only ruler and compasses are allowed. There are three kinds: tangents from an outside point, and circles round and inside a triangle or a regular hexagon. The arcs bring marks, so never rub them out.
## Tangents from an outside point
**Given:** a circle with centre O, and a point P outside it.
1. Join OP.
2. Bisect OP. Call the middle M.
3. With centre M and radius MO, draw a circle. It cuts the first circle at A and B.
4. Join PA and PB. These are the tangents.
```draw 320 206 Tangents to a circle from the point P
c 84 100 46
c.g 169 100 85
l 84 100 254 100
l.p 96.4 55.7 254 100
l.p 96.4 144.3 254 100
d.g 84 100 96.4 55.7
d.g 84 100 96.4 144.3
f.k 84 100 3
f.k 169 100 3
f.k 254 100 3
f.p 96.4 55.7 3
f.p 96.4 144.3 3
t 72 104 O
t 180 116 M
t 266 104 P
t 90 46 A
t 90 164 B
d.g 169 76 169 124
```
**Why it works:** ∠OAP is an angle in a semicircle, so it is 90°. The radius is perpendicular to PA, so PA is a tangent.
Check: PA = PB, and PA² = OP² − r².
E: Draw a circle of radius 3 cm and two tangents to it from a point 5 cm from the centre. Measure a tangent.
S: Follow the four steps with r = 3 cm and OP = 5 cm.
S: Each tangent is **4 cm**, because 5² − 3² = 4².
%% sqrt(25-9) == 4
## Circumscribed circle of a triangle
Circumcircle :: The circle that passes through all the corners of a figure.
Circumcentre :: The centre of the circumcircle. In a triangle it is where the perpendicular bisectors of the sides cross.
1. Draw the triangle.
2. Draw the **perpendicular bisectors of two sides**. They cross at O.
3. With centre O and radius OA, draw the circle. It passes through A, B and C.
```draw 320 196 The circumscribed and the inscribed circle of a triangle
c.p 90 92 66
z 72.9 28.2 32.8 125 147.2 125
d.r 108.6 99.7 30.6 67.4
d.r 90 68.9 90 154.7
f.k 90 92 3
t 102 86 O
t 90 186 bisect the SIDES
z 244 26 180 154 312 154
c.p 245.1 113.8 40.2
d.r 244 26 245.4 140.1
d.r 180 154 271.1 97.7
d.r 245.1 113.8 245.1 154
f.k 245.1 113.8 3
t 257.1 111.8 I
t 246 186 bisect the ANGLES
```
## Inscribed circle of a triangle
Incircle :: The circle inside a figure that touches all its sides.
Incentre :: The centre of the incircle. In a triangle it is where the bisectors of the angles cross.
1. Draw the triangle.
2. Draw the **bisectors of two angles**. They cross at I.
3. From I draw a perpendicular to one side. This is the radius.
4. With centre I and this radius, draw the circle.
!! Circle through the **corners**: bisect the **sides**. Circle touching the **sides**: bisect the **angles**.
## Regular hexagon
Regular hexagon :: A figure with six equal sides and six equal angles of 120°. Its side is equal to the radius of its circumcircle.
%% (6-2)*180/6 == 120
**To draw one of side 4 cm:** draw a circle of radius 4 cm. With the same radius mark six points round it. Join them.
**Circumscribed circle:** when the hexagon is given, bisect two of its sides. The bisectors cross at the centre O. The radius is OA (equal to the side).
**Inscribed circle:** bisect two angles (or sides). From O draw the perpendicular to a side. That is the radius.
```draw 320 200 A regular hexagon with its circumscribed and inscribed circles
c.p 160 96 76
z 236 96 198 30.2 122 30.2 84 96 122 161.8 198 161.8
c.r 160 96 65.8
f.k 160 96 3
l.g 160 96 236 96
l.g 160 96 160 30.2
t 150 110 O
t.p 198 90 R
t.r 170 66 r
t 160 192 R = side, r = side × √3 ÷ 2
```
E: Draw a regular hexagon of side 4 cm and its inscribed circle. Find the radius.
S: The triangle OAB is equilateral with side 4 cm. Its height is 4 × √3 ÷ 2.
S: r ≈ **3.5 cm**
%% 4*sqrt(3)/2 ~= 3.46
## Angles with compasses
| Angle | How |
|---|---|
| 60° | an arc with the corner as centre, then the same radius from where it cuts the arm |
| 30° | bisect 60° |
| 120° | mark 60° twice |
| 90° | bisect the angle between 60° and 120° |
| 45° | bisect 90° |
| 75° | bisect the angle between 60° and 90° |
%% (60+120)/2 == 90; (60+90)/2 == 75
## Marks are for
- a neat figure with a **sharp pencil**, sizes right to 1 mm and 1°,
- **all arcs** left on the page,
- letters at every point, and the answer measured when asked.
>> Draw a small rough sketch first, with all the sizes. Then start the real one with the longest side as the base.

Q3: Write the steps for drawing two tangents to a circle from an outside point P.
A: Join OP and bisect it at M. With centre M and radius MO draw a circle that cuts the first one at A and B. Join PA and PB.
Q2: In a triangle, which lines do you draw to find (a) the circumcentre, (b) the incentre?
A: (a) The perpendicular bisectors of two sides. (b) The bisectors of two angles.
Q2: A circle has radius 5 cm. A point is 13 cm from its centre. How long is the tangent from it?
A: √(169 − 25) = **12 cm**
%% sqrt(169-25) == 12
Q2: A regular hexagon has a side of 5 cm. What is the radius of its circumscribed circle? Why?
A: 5 cm. The six triangles at the centre are equilateral.
Q2: Why are PA and PB tangents in the construction with the circle on OP as diameter?
A: ∠OAP and ∠OBP are angles in a semicircle, so they are 90°. A line at 90° to the radius at its end is a tangent.
Q3: Draw a triangle with sides 5 cm, 12 cm and 13 cm and its circumscribed circle. What is the radius, and where is the centre?
A: The triangle is right-angled, as 5² + 12² = 13². So the centre is the middle of the longest side, and the radius is **6.5 cm**.
%% 25+144 == 169; 13/2 == 6.5
