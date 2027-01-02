# Topographical Map Study
> This question is compulsory. The answers are all on the map sheet, so practice brings full marks. Learn grid references, contours, colours and signs, and how to measure.
## The sheet
Topographical map :: A large-scale map that shows natural and man-made things of a small area with fixed signs. In India the Survey of India makes it.
| Number | Meaning |
|---|---|
| Scale **1 : 50,000** | 1 cm on the map is 50,000 cm = 0.5 km on the ground; so **2 cm = 1 km** |
| Contour interval | **20 m** |
| One grid square | 2 cm by 2 cm = 1 km by 1 km = **1 km²** |
%% 50000/100000 == .5; 2*.5 == 1
## Grid references
Eastings :: The red lines that run up and down. Their numbers get bigger to the east.
Northings :: The red lines that run from left to right. Their numbers get bigger to the north.
!! **Easting first, then northing.** Go along the passage, then up the stairs.
```draw 290 236 A six figure grid reference
R.p 150 110 90 90
l.r 60 10 60 200
l.r 150 10 150 200
l.r 240 10 240 200
l.r 50 200 262 200
l.r 50 110 262 110
l.r 50 20 262 20
t 60 218 20
t 150 218 21
t 240 218 22
n 44 204 45
n 44 114 46
n 44 24 47
f.k 186 146 4
s 194 150 temple
d.b 186 150 186 200
d.b 150 146 180 146
t.b 186 232 4 tenths
t.b 118 150 6 tenths
```
| Kind | How | Here |
|---|---|---|
| **Four figures** | names the whole square by its left and lower line | **2145** |
| **Six figures** | names one point: divide the square into tenths | 21**4** 45**6** |
E: The temple is 4 tenths to the right of line 21 and 6 tenths above line 45. Write its six figure reference.
S: Easting: 21 and 4 tenths → 214
S: Northing: 45 and 6 tenths → 456
S: Answer: **214456**

Use four figures for big things such as a village or a tank, six for small ones such as a temple, a well or a height.
## Contours
Contour :: A brown line that joins places of the same height above sea level.
Contour interval :: The difference in height between two contours next to each other.
| Contours | Land |
|---|---|
| close together | **steep** slope |
| far apart | **gentle** slope |
| none or very few | flat land |
| closed rings, higher inside | hill |
| V shape pointing **uphill** | **valley** with a stream |
| V or U shape pointing **downhill** | **spur** |
| many lines touching | cliff |
```draw 320 176 A hill with one steep and one gentle side
e.o 150 84 132 72
e.o 118 84 92 52
e.o 92 84 56 34
e.o 72 84 26 16
t.o 272 84 100
t.o 200 84 120
t.o 138 84 140
t.o 90 84 160
f.k 66 84 3
t.r 30 170 steep
a.r 30 156 30 104
t.n 240 170 gentle
a.n 240 158 230 112
```
```draw 320 190 A valley and a spur
p.o M8 66C44 66 62 58 78 30C94 58 112 66 140 66C180 66 200 104 232 104C264 104 282 66 312 66
p.o M8 110C44 110 62 102 78 74C94 102 112 110 140 110C180 110 200 148 232 148C264 148 282 110 312 110
p.o M8 154C44 154 62 146 78 118C94 146 112 154 140 154C180 154 200 184 232 184C264 184 282 154 312 154
p.b M78 12L78 184
s.b 84 18 stream
t.o 150 60 140
t.o 150 104 120
t.o 150 148 100
t.r 42 40 VALLEY
t.r 232 78 SPUR
```
| Height sign | Meaning |
|---|---|
| **. 320** | spot height: height of a point |
| **△ 540** | triangulated height: measured exactly, with a triangle |
| **BM 210** | bench mark: height cut in a stone or wall |
| **5r** near a well or bank | relative height or depth: 5 m, not above sea level |
Relative height :: The height or depth of a thing compared with the land around it, such as a dam of 12 m.
## Colours
| Colour | Shows |
|---|---|
| **Blue** | water that is there: river, tank, well |
| **Black** | names, railways, dry rivers, edges of villages |
| **Red** | roads, grid lines, settlements |
| **Brown** | contours, sand |
| **Green** | forest, trees |
| **Yellow** | farm land |
| **White** | waste land without crops |
## Signs to know
| Sign | Meaning |
|---|---|
| blue line | river with water all year |
| black line with sand between | dry river bed in summer |
| blue ring / black ring | well with water / dry well |
| tank in blue / white with black edge | water all year / dry in summer |
| thick black line with small cross lines | railway, broad gauge |
| two red lines | metalled road |
| red broken line | cart track or footpath |
| PO, PS, RH, DB | post office, police station, rest house, dak bungalow |
| black letters in slanting type | names of water bodies |
| row of short lines beside a river | broken ground from erosion |
| ))) across a stream with a number | water fall or rapid |
| x across a road through hills | pass |
**Water that is seasonal** has a black edge; water all year is blue. Rows of broken ground and dry streams show a **dry season and heavy rain in a few months**.
## Drainage
Drainage pattern :: The shape that a river and its branches make.
```draw 320 130 Three drainage patterns
p.b M54 104L54 60M54 92L30 66M54 84L78 54M54 62L38 32M54 62L66 30M30 66L16 50M78 54L92 40
p.b M116 88L206 88M134 88L134 30M160 88L160 42M188 88L188 26M118 48L134 48M134 62L148 62M188 44L204 44M174 60L188 60
e.o 268 62 14 11
p.b M268 46L268 20M282 54L304 36M284 68L308 82M268 78L268 106M254 70L230 86M254 54L232 36
t 54 124 dendritic
t 160 124 trellised
t 268 124 radial
```
| Pattern | Looks like | Where |
|---|---|---|
| **Dendritic** | branches of a tree | rock of one kind, gentle slope |
| **Trellised** | branches meet at right angles | hard and soft rock side by side |
| **Radial** | flow away from one centre | around a hill |
## Settlements
| Pattern | Looks like | Why |
|---|---|---|
| **Nucleated** (compact) | houses close together | good land, water at one place |
| **Scattered** (dispersed) | houses far apart | hills, forest, poor land |
| **Linear** | along a road, river or canal | transport, water |
**What do the people do?** Yellow land: farming. Forest: wood. Open scrub: cattle. Railway and market: trade.
## Direction, distance, area
```draw 300 190 The eight directions
a.k 150 96 150 30
a.k 150 96 150 162
a.k 150 96 216 96
a.k 150 96 84 96
l.g 150 96 196 50
l.g 150 96 196 142
l.g 150 96 104 142
l.g 150 96 104 50
T 150 22 N
T 150 180 S
T 228 100 E
T 72 100 W
t 212 44 NE
t 212 158 SE
t 88 158 SW
t 88 44 NW
```
Stand at the place after the word **from**. "Direction of B from A": stand at A and look to B.
Three ways to show scale :: In words (2 cm to 1 km), as a fraction (1 : 50,000), and as a line scale.
= Distance in km = centimetres on the map ÷ 2 | scale 1 : 50,000
= Area in km² = length in km × breadth in km
E: Two temples are 7.4 cm apart on a 1 : 50,000 map. Find the distance.
S: 7.4 ÷ 2 = **3.7 km**
%% 7.4/2 == 3.7
E: An area goes from easting 20 to 25 and from northing 45 to 49. Find the area.
S: 5 km × 4 km = **20 km²**
%% (25-20)*(49-45) == 20

For a curved road lay a thread along it, then measure the thread.

>> Always write the unit: km, km² or m. Without it a mark is lost. Count the grid squares twice.

Q2: What do closely spaced contours show? What do widely spaced ones show?
A: Close contours show a steep slope. Contours far apart show a gentle slope.
Q2: The distance on a 1 : 50,000 map is 9 cm. Find the distance on the ground.
A: 9 ÷ 2 = 4.5 km.
Q2: Name two natural and two man-made features of a map.
A: Natural: a river, a hill. Man-made: a road, a temple.
Q2: What does a well drawn in blue show, and a well in black?
A: Blue: it has water. Black: it is dry.
Q2: Name the drainage pattern in which streams flow away from a hill in all directions.
A: Radial drainage.
Q3: A region goes from easting 62 to 68 and from northing 10 to 13. What is its area?
A: Length = 6 km, breadth = 3 km.
A: Area = 6 × 3 = 18 km².
Q2: What is meant by 6r beside a stream?
A: The relative height of the bank is 6 m. It is 6 m higher than the bed of the stream.
