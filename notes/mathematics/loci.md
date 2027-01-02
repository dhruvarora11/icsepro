# Loci
> A locus is the path of a point that moves by a rule. There are only three important ones. Each has a construction, and two of them together fix a point.
## Meaning
Locus :: The path traced by a point that moves under a given condition. The plural is loci.
Equidistant :: At the same distance from two things.
A locus works both ways: every point that obeys the rule is on the path, and every point on the path obeys the rule.
## The three main loci
| The point is always | Its locus is |
|---|---|
| at a fixed distance from a fixed **point** | a **circle** with that point as centre |
| equidistant from two fixed **points** A and B | the **perpendicular bisector** of AB |
| equidistant from two **lines that cross** | the **bisectors of the angles** between them |
```draw 320 150 The three main loci
c.p 54 66 40
f.k 54 66 3
d.g 54 66 94 66
t 54 128 circle
l 120 66 206 66
f.k 120 66 3
f.k 206 66 3
l.p 163 20 163 112
t 120 82 A
t 206 82 B
t 163 128 perpendicular;bisector
l 236 110 312 46
l 236 110 312 110
l.p 236 110 312 78
t 276 128 angle bisector
```
Perpendicular bisector :: The line that cuts another line into two equal parts at 90°.
**Some more:**
| The point is always | Its locus is |
|---|---|
| at a fixed distance from a **line** | two lines parallel to it, one on each side |
| equidistant from two **parallel lines** | a parallel line halfway between them |
| the centre of a circle that rolls along a line | a line parallel to it |
| the corner of a right angle on the diameter AB | a circle with AB as diameter |
| the middle of equal chords of a circle | a smaller circle with the same centre |
!! **Two points: perpendicular bisector. Two lines: angle bisector.** See which one the question gives.
## Constructions
**Perpendicular bisector of AB.**
1. With centre A and radius more than half of AB, draw arcs above and below AB.
2. With centre B and the **same radius**, cut these arcs.
3. Join the two crossings.
```draw 300 190 The perpendicular bisector of AB with its arcs
l 80 96 220 96
t 70 100 A
t 232 100 B
p.g M130 22A90 90 0 0 1 162 60
p.g M170 22A90 90 0 0 0 138 60
p.g M130 170A90 90 0 0 0 162 132
p.g M170 170A90 90 0 0 1 138 132
l.p 150 10 150 184
```
**Bisector of an angle.**
1. With the corner O as centre, draw an arc that cuts both arms at P and Q.
2. With centres P and Q and the same radius, draw two arcs that cut at R.
3. Join OR.
## Points that obey two rules
Draw both loci. The point is where they **cross**.
| In a triangle ABC | The point is |
|---|---|
| equidistant from A, B and C | the **circumcentre**: bisectors of the **sides** |
| equidistant from AB, BC and CA | the **incentre**: bisectors of the **angles** |
Circumcentre :: The point where the perpendicular bisectors of the sides of a triangle meet. It is equidistant from the corners.
Incentre :: The point where the bisectors of the angles of a triangle meet. It is equidistant from the sides.
E: Use ruler and compasses. Draw △ABC with AB = 6 cm, BC = 7 cm and ∠B = 60°. Find a point P that is equidistant from AB and BC, and also equidistant from B and C.
S: Draw BC = 7 cm. Make 60° at B and cut BA = 6 cm. Join AC.
S: Draw the **bisector of ∠ABC**. Every point on it is equidistant from AB and BC.
S: Draw the **perpendicular bisector of BC**. Every point on it is equidistant from B and C.
S: They cross at **P**. By measuring, PB = PC ≈ 4.0 cm.
%% 3.5/cos(30) ~= 4.04

E: P is a point that moves so that it is always 3 cm from a fixed point O, and A is 5 cm from O. How many positions of P are 4 cm from A?
S: First locus: a circle with centre O and radius 3 cm. Second locus: a circle with centre A and radius 4 cm.
S: 3 + 4 = 7 is more than 5, and 4 − 3 = 1 is less than 5, so the circles cut at **two** points.
%% 3+4 == 7

>> Leave all the arcs. In words, write which locus each line is: "the bisector of ∠B is the locus of points equidistant from AB and BC".

Q2: What is the locus of a point equidistant from two intersecting lines?
A: The bisectors of the angles between the lines.
Q2: What is the locus of the centre of a wheel that rolls along a straight level road?
A: A straight line parallel to the road, at a height equal to the radius of the wheel.
Q2: A point in a triangle is at the same distance from all three sides. What is it called, and how do you find it?
A: The incentre. Draw the bisectors of two angles; it is where they cross.
Q2: Describe the locus of points 2 cm from a given line.
A: Two lines parallel to the given line, one on each side, at 2 cm from it.
Q3: A, B and C are three trees that are not in one line. A tap must be at the same distance from all three. How do you find its place?
A: Join AB and BC. Draw the perpendicular bisectors of both.
A: The tap is at the point where they cross, the circumcentre of the triangle.
Q1: What is the locus of a point at 5 cm from a fixed point?
A: A circle with that point as centre and radius 5 cm.
