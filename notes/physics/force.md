# Force
> A force can turn a body as well as push it. This chapter is about turning: moments, balance, the centre of gravity and motion in a circle.
> Almost every paper has one sum in which a metre rule balances on a knife-edge. Learn the method in part 6 and you can do all of them.
## Moment of a force
A force can move a body from place to place (**translational motion**) or turn it about a fixed point, the pivot (**rotational motion**). Its turning effect is called its **moment**, or torque.
!! Moment of a force = force × **perpendicular distance** of its line of action from the pivot.
= Moment = F × d | F in N, d in m, moment in N m
- SI unit: **N m**. CGS unit: **dyne cm**. 1 N m = 10⁷ dyne cm.
- It is a vector. **Anticlockwise is positive**, clockwise is negative.
- It is greatest when the force is at right angles to the rod, and **zero** when its line passes through the pivot.
```draw 250 175 Three equal forces act at the end A of a rod that is pivoted at O
R.g 36 92 136 7
f 40 95 5
a.p 170 95 170 34 F₁
a.p 170 95 214 51 F₂
a.p 170 95 228 95 F₃
d 170 95 97 168
l.g 40 95 105 160 
T 24 99 O
T 176 116 A
t.g 62 138 d
```
^ F₁ has the greatest moment: its distance is the whole rod. F₂ has less: its distance is only d. F₃ has none: its line passes through O.
**Use it to explain:** why a door handle is far from the hinges, why a bicycle has long pedal arms and why a long spanner opens a tight nut. The distance is larger, so a smaller force gives the same moment.
## Couple
Two equal and opposite forces that do **not** act along the same line make a couple. Their resultant is zero, so a couple turns a body but does not move it from its place. Turning a steering wheel, a tap or a key needs a couple.
= Moment of a couple = F × d | F is one of the forces, d is the perpendicular distance between them
```draw 240 150 A steering wheel with two equal and opposite forces
c 120 76 54
c 120 76 45
a.p 66 76 66 132 F
a.p 174 76 174 20 F
A 70 76 170 76 d
```
^ This couple turns the wheel anticlockwise, so its moment is positive.
One force only? A **pivoted** body can only turn. A **free** body that is pushed off its centre moves forward and also turns.
## Equilibrium and the principle of moments
A body is in equilibrium when the resultant of all the forces is zero **and** the moments about any point add up to zero.
Static equilibrium :: The body stays at rest. Example: a book on a table.
Dynamic equilibrium :: The body keeps moving with the same velocity. Example: a raindrop falling at a steady speed. Its acceleration is zero, not its velocity.
Principle of moments :: When a body is in equilibrium, the sum of the anticlockwise moments about the pivot is equal to the sum of the clockwise moments.
```draw 260 105 A rule pivoted at its centre with a weight on each side
R.g 20 34 220 9
Z.g 130,43 122,60 138,60
A 50 24 130 24 d₁
A 130 24 200 24 d₂
a.r 50 43 50 84 W₁
a.r 200 43 200 84 W₂
```
^ W₁ × d₁ = W₂ × d₂. The rule is pivoted at its centre, so its own weight has no moment.
**To check it with a metre rule:** hang the rule from two spring balances and hang slotted weights from it until it is level. Take any point as the pivot. Work out the moment of each force about it: both readings, both weights and the rule's own weight at 50 cm. The clockwise total equals the anticlockwise total.
```svg
<svg viewBox="0 0 240 112" role="img" aria-label="A metre rule hung from two spring balances, with two weights and its own weight W"><line x1="20" y1="3" x2="220" y2="3" stroke="#1e1b2c" stroke-width="3"/><line x1="48" y1="4" x2="48" y2="12" stroke="#1e1b2c" stroke-width="1"/><rect x="40" y="12" width="16" height="26" rx="3" fill="#fff" stroke="#1e1b2c" stroke-width="1.2"/><text x="48" y="29" text-anchor="middle" fill="#1e1b2c" font-size="12" font-weight="700">A</text><line x1="48" y1="38" x2="48" y2="50" stroke="#1e1b2c" stroke-width="1"/><line x1="192" y1="4" x2="192" y2="12" stroke="#1e1b2c" stroke-width="1"/><rect x="184" y="12" width="16" height="26" rx="3" fill="#fff" stroke="#1e1b2c" stroke-width="1.2"/><text x="192" y="29" text-anchor="middle" fill="#1e1b2c" font-size="12" font-weight="700">B</text><line x1="192" y1="38" x2="192" y2="50" stroke="#1e1b2c" stroke-width="1"/><rect x="20" y="50" width="200" height="10" fill="#dcd8ea" stroke="#1e1b2c" stroke-width="1.2"/><line x1="40.0" y1="50" x2="40.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="60.0" y1="50" x2="60.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="80.0" y1="50" x2="80.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="100.0" y1="50" x2="100.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="120.0" y1="50" x2="120.0" y2="55" stroke="#1e1b2c" stroke-width="0.8"/><line x1="140.0" y1="50" x2="140.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="160.0" y1="50" x2="160.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="180.0" y1="50" x2="180.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="200.0" y1="50" x2="200.0" y2="53" stroke="#1e1b2c" stroke-width="0.8"/><line x1="84" y1="60" x2="84" y2="76" stroke="#1e1b2c" stroke-width="1"/><rect x="75" y="76" width="18" height="13" rx="1.5" fill="#b23a26"/><text x="84" y="103" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="400">W<tspan dy="3" font-size="9">1</tspan></text><line x1="156" y1="60" x2="156" y2="76" stroke="#1e1b2c" stroke-width="1"/><rect x="147" y="76" width="18" height="13" rx="1.5" fill="#b23a26"/><text x="156" y="103" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="400">W<tspan dy="3" font-size="9">2</tspan></text><line x1="120" y1="60" x2="120.0" y2="86.0" stroke="#b23a26" stroke-width="2"/><polygon fill="#b23a26" points="120,94 116.16,86.00 123.84,86.00"/><text x="120" y="108" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="400">W</text></svg>
```
^ The rule is level. W is its own weight.
## Centre of gravity (CG)
Centre of gravity :: The point about which the moments of the weights of all the particles of the body add up to zero. The whole weight acts there.
- It depends on the **shape** of the body and on **how its mass is spread**. Do not write "mass" or "size".
- It can lie where there is no material, as in a ring.
- Stick clay on one side and the CG moves **towards** the clay. Cut a piece off and it moves **away** from the cut.
- If a rule balances by itself at 40 cm, its CG is at 40 cm, not 50 cm.
- A body that hangs freely comes to rest with its CG **straight below** the point it hangs from. Its weight then has no moment about that point.
| Body | Where its CG is |
|---|---|
| Uniform rod | its middle |
| Disc, ring or ball | its centre |
| Rectangle or parallelogram | where the diagonals cross |
| Triangle | where the medians cross |
| Cylinder | the middle of its axis |
| Solid cone | 1/4 of the height above the base |
| Hollow cone | 1/3 of the height above the base |

**To find the CG of an irregular sheet:** make three holes near its edge. Hang the sheet and a plumb line from one hole and draw the line. Do the same from the other holes. The lines cross at the CG.
```svg
<svg viewBox="0 0 240 170" role="img" aria-label="An irregular sheet hung from a pin with a plumb line. Three lines cross at G"><path d="M62 52C78 22 104 14 128 20C160 26 178 48 172 78C168 104 150 130 118 132C84 134 50 118 46 90C44 74 52 66 62 52Z" fill="#dcd8ea" stroke="#1e1b2c" stroke-width="1.2"/><line x1="62" y1="62" x2="166" y2="96.67" stroke="#6b6780" stroke-width="1.1" stroke-dasharray="4 3"/><line x1="158" y1="46" x2="58" y2="112.67" stroke="#6b6780" stroke-width="1.1" stroke-dasharray="4 3"/><line x1="110" y1="28" x2="110" y2="152" stroke="#6549d6" stroke-width="1.6"/><path d="M105 152h10l-5 13z" fill="#6549d6"/><circle cx="110" cy="28" r="3.2" fill="#fff" stroke="#1e1b2c" stroke-width="1.2"/><circle cx="62" cy="62" r="3.2" fill="#fff" stroke="#1e1b2c" stroke-width="1.2"/><circle cx="158" cy="46" r="3.2" fill="#fff" stroke="#1e1b2c" stroke-width="1.2"/><circle cx="110" cy="78" r="4" fill="#b23a26"/><text x="118" y="62" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="700">G</text><text x="122" y="162" text-anchor="start" fill="#6549d6" font-size="12" font-weight="400">plumb line</text></svg>
```
^ The lines from all three holes cross at the centre of gravity, G.
## Uniform circular motion
This is motion in a circle at a steady speed. The speed stays the same, but the direction changes at every point. So the **velocity changes**, and the motion is **accelerated**.
```draw 260 165 A stone moving in a circle about C
d 86 88 86 88
p.g M150 88A64 64 0 1 1 22 88A64 64 0 1 1 150 88
l 86 88 150 88
f 86 88 3
T 76 92 C
a 150 88 150 26 velocity
a.p 150 88 100 88
t.p 116 106 centripetal
f 150 88 6
```
^ The velocity is along the tangent. The centripetal force is towards the centre C.
| | Centripetal force | Centrifugal force |
|---|---|---|
| Direction | towards the centre | away from the centre |
| Is it real? | yes | no, it only seems to act |
| Noticed by | someone outside | someone in the circle |
- **What gives the centripetal force?** Stone on a string: tension. Car on a bend: friction. Moon: the Earth's gravity.
- It does **no work**, because it is at 90° to the motion.
- If the string breaks, the stone flies off along the **tangent**.
## Solved sums
>> 1. Draw the rule and its pivot. 2. Mark every weight; a uniform rule's own weight acts at 50 cm. 3. Measure each distance from the pivot. 4. Write anticlockwise moments = clockwise moments.
>> 1 gf is the weight of 1 g. In a balance sum you can keep the weights in gf and the distances in cm.
E: A force of 40 N acts at right angles to a spanner, 15 cm from the nut. Find (i) its moment, (ii) the force needed with a 25 cm spanner.
S: (i) Moment = 40 N × 0.15 m = **6 N m**
S: (ii) F × 0.25 m = 6 N m, so F = **24 N**
%% 40*.15 == 6; 6/.25 == 24

E: A uniform metre rule balances on a knife-edge at 40 cm when 45 gf hangs at 20 cm. Find the weight of the rule.
```svg
<svg viewBox="0 0 240 112" role="img" aria-label="A rule on a knife-edge at 40 cm with 45 gf at 20 cm"><text x="20" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">0</text><text x="60" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">20</text><text x="100" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">40</text><text x="120" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">50</text><text x="220" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">100</text><rect x="20" y="34" width="200" height="10" fill="#dcd8ea" stroke="#1e1b2c" stroke-width="1.2"/><line x1="40.0" y1="34" x2="40.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="60.0" y1="34" x2="60.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="80.0" y1="34" x2="80.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="100.0" y1="34" x2="100.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="120.0" y1="34" x2="120.0" y2="39" stroke="#1e1b2c" stroke-width="0.8"/><line x1="140.0" y1="34" x2="140.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="160.0" y1="34" x2="160.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="180.0" y1="34" x2="180.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="200.0" y1="34" x2="200.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><polygon points="100,44 92,59 108,59" fill="#1e1b2c"/><line x1="60" y1="44" x2="60" y2="68" stroke="#1e1b2c" stroke-width="1"/><rect x="51" y="68" width="18" height="13" rx="1.5" fill="#b23a26"/><text x="60" y="95" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="400">45 gf</text><line x1="120" y1="44" x2="120.0" y2="74.0" stroke="#b23a26" stroke-width="2"/><polygon fill="#b23a26" points="120,82 116.16,74.00 123.84,74.00"/><text x="126" y="84" text-anchor="start" fill="#b23a26" font-size="12" font-weight="400">W</text></svg>
```
S: Distances from the pivot: 40 − 20 = 20 cm and 50 − 40 = 10 cm
S: Anticlockwise = clockwise: 45 × 20 = W × 10
S: W = **90 gf**
%% 45*(40-20) == 90*(50-40)

E: A uniform metre rule weighs 100 gf. 40 gf hangs at the 0 mark and 60 gf at the 100 cm mark. Where must the knife-edge be?
```svg
<svg viewBox="0 0 240 112" role="img" aria-label="A rule with 40 gf at 0, 60 gf at 100 cm and its own weight 100 gf at 50 cm"><text x="20" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">0</text><text x="120" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">50</text><text x="135" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400" font-style="italic">x</text><text x="220" y="29" text-anchor="middle" fill="#6b6780" font-size="11" font-weight="400">100</text><rect x="20" y="34" width="200" height="10" fill="#dcd8ea" stroke="#1e1b2c" stroke-width="1.2"/><line x1="40.0" y1="34" x2="40.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="60.0" y1="34" x2="60.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="80.0" y1="34" x2="80.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="100.0" y1="34" x2="100.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="120.0" y1="34" x2="120.0" y2="39" stroke="#1e1b2c" stroke-width="0.8"/><line x1="140.0" y1="34" x2="140.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="160.0" y1="34" x2="160.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="180.0" y1="34" x2="180.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><line x1="200.0" y1="34" x2="200.0" y2="37" stroke="#1e1b2c" stroke-width="0.8"/><polygon points="130,44 122,59 138,59" fill="#1e1b2c"/><line x1="20" y1="44" x2="20" y2="68" stroke="#1e1b2c" stroke-width="1"/><rect x="11" y="68" width="18" height="13" rx="1.5" fill="#b23a26"/><text x="20" y="95" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="400">40 gf</text><line x1="220" y1="44" x2="220" y2="68" stroke="#1e1b2c" stroke-width="1"/><rect x="211" y="68" width="18" height="13" rx="1.5" fill="#b23a26"/><text x="220" y="95" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="400">60 gf</text><line x1="120" y1="44" x2="120.0" y2="74.0" stroke="#b23a26" stroke-width="2"/><polygon fill="#b23a26" points="120,82 116.16,74.00 123.84,74.00"/><text x="116" y="98" text-anchor="middle" fill="#b23a26" font-size="12" font-weight="400">100 gf</text></svg>
```
S: Let it be at x cm. The right side is heavier, so x is more than 50.
S: 40 × x + 100 × (x − 50) = 60 × (100 − x)
S: 200x = 11000, so x = **55 cm**
%% 40*55+100*(55-50) == 60*(100-55)

E: A beam 3 m long weighs 90 N. Its CG is 1.2 m from the pivot at its left end. What upward force F at the other end keeps it level?
```svg
<svg viewBox="0 0 240 106" role="img" aria-label="A beam pivoted at its left end"><rect x="20" y="52" width="200" height="9" fill="#dcd8ea" stroke="#1e1b2c" stroke-width="1.2"/><polygon points="20,61 12,76 28,76" fill="#1e1b2c"/><line x1="100" y1="56" x2="100.0" y2="90.0" stroke="#b23a26" stroke-width="2"/><polygon fill="#b23a26" points="100,98 96.16,90.00 103.84,90.00"/><text x="106" y="100" text-anchor="start" fill="#b23a26" font-size="12" font-weight="400">90 N</text><line x1="218" y1="52" x2="218.0" y2="21.0" stroke="#6549d6" stroke-width="2.4"/><polygon fill="#6549d6" points="218,12 222.32,21.00 213.68,21.00"/><text x="208" y="20" text-anchor="middle" fill="#6549d6" font-size="12" font-weight="700">F</text><line x1="119.0" y1="42" x2="25.0" y2="42.0" stroke="#6b6780" stroke-width="1"/><polygon fill="#6b6780" points="20,42 25.00,39.60 25.00,44.40"/><line x1="119.0" y1="42" x2="213.0" y2="42.0" stroke="#6b6780" stroke-width="1"/><polygon fill="#6b6780" points="218,42 213.00,44.40 213.00,39.60"/><text x="119.0" y="37" text-anchor="middle" fill="#6b6780" font-size="12" font-weight="400">3 m</text><line x1="59.0" y1="84" x2="25.0" y2="84.0" stroke="#6b6780" stroke-width="1"/><polygon fill="#6b6780" points="20,84 25.00,81.60 25.00,86.40"/><line x1="59.0" y1="84" x2="93.0" y2="84.0" stroke="#6b6780" stroke-width="1"/><polygon fill="#6b6780" points="98,84 93.00,86.40 93.00,81.60"/><text x="59.0" y="79" text-anchor="middle" fill="#6b6780" font-size="12" font-weight="400">1.2 m</text></svg>
```
S: F × 3 = 90 × 1.2 = 108, so F = **36 N**
%% 36*3 == 90*1.2
## Key words
Moment of a force :: The turning effect of a force: force × perpendicular distance of its line of action from the pivot.
Couple :: Two equal and opposite parallel forces that do not act along the same line.
Equilibrium :: The resultant of all the forces is zero and the moments about any point add up to zero.
Uniform circular motion :: Motion in a circle at a constant speed. The velocity changes all the time.
Centripetal force :: The real force towards the centre that keeps a body moving in a circle.
Centrifugal force :: A force away from the centre that only seems to act. Someone moving in the circle feels it.

Q2: Where should you push a door to open it with the least force? Give a reason.
A: At the edge furthest from the hinges. The perpendicular distance is greatest there, so the least force gives the same moment.
Q1: Two equal and opposite forces act on a free body, but not along the same line. How does it move?
A: It only turns.
Q2: A force of 15 N acts at right angles to a handle, 0.4 m from the pivot, and turns it clockwise. Write its moment with the correct sign.
A: 15 × 0.4 = 6, so the moment is **−6 N m**.
%% 15*.4 == 6
Q2: Name two things that decide where the CG of a body is.
A: Its shape, and how its mass is spread.
Q1: A hollow cone is 12 cm high. How far from the base is its CG?
A: 12 ÷ 3 = **4 cm**
Q3: A uniform metre rule balances at 60 cm when 20 gf hangs at 10 cm and 80 gf hangs at 90 cm. Find the weight of the rule.
A: 20 × 50 + W × 10 = 80 × 30
A: 10 W = 1400, so W = **140 gf**
%% 20*(60-10)+140*(60-50) == 80*(90-60)
Q1: How much work does the centripetal force do on a stone moving in a circle?
A: None. The force is always at 90° to the motion.
