# Mensuration
> Learn the formulas of three solids: cylinder, cone and sphere. Most questions join two solids, or melt one and make another. Read first whether the question wants an **area** or a **volume**.
## The solids
Curved surface area (C.S.A.) :: The area of the curved part only.
Total surface area (T.S.A.) :: The area of the curved part and the flat ends.
Volume :: The space that a solid takes up. Its unit is cm³ or m³.
Slant height (l) :: The distance from the tip of a cone to the edge of its base, along the surface.
Hemisphere :: Half of a sphere.
```draw 320 170 A cylinder, a cone, a sphere and a hemisphere
e 46 30 30 9
l 16 30 16 116
l 76 30 76 116
p M16 116A30 9 0 0 0 76 116
l.p 46 30 76 30
t.p 60 16 r
t.r 86 76 h
t 46 148 cylinder
p M98 116A30 9 0 0 0 158 116
p.g M98 116A30 9 0 0 1 158 116
l 98 116 128 24
l 158 116 128 24
d.r 128 24 128 116
l.p 128 116 158 116
t.p 148 136 r
t.r 120 88 h
t.b 152 66 l
t 118 152 cone
c 204 84 32
p.g M172 84A32 9 0 0 0 236 84
l.p 204 84 236 84
t.p 220 78 r
t 204 148 sphere
p M250 72A32 32 0 0 0 314 72
e 282 72 32 8
l.p 282 72 314 72
t.p 298 58 r
t 282 148 hemisphere
```
| Solid | C.S.A. | T.S.A. | Volume |
|---|---|---|---|
| Cylinder | 2πrh | 2πr(h + r) | πr²h |
| Cone | πrl | πr(l + r) | ⅓πr²h |
| Sphere | 4πr² | 4πr² | $\frac{4}{3}\pi r^3$ |
| Hemisphere | 2πr² | 3πr² | $\frac{2}{3}\pi r^3$ |
= Cylinder: C.S.A. = 2πrh, volume = πr²h
= Cone: l² = h² + r², C.S.A. = πrl, volume = ⅓πr²h
= $\text{Sphere: surface} = 4\pi r^2, \quad \text{volume} = \tfrac{4}{3}\pi r^3$
= $\text{Hemisphere: curved surface} = 2\pi r^2, \quad \text{volume} = \tfrac{2}{3}\pi r^3$
= Hollow cylinder: volume = π(R² − r²)h | R outer radius, r inner radius
1 m³ = 1000 litres, 1000 cm³ = 1 litre.
## Solids joined together
!! **Volumes add up. Surfaces do not.** The faces that are stuck together are hidden, so leave them out.
| Solid | Outer surface |
|---|---|
| Cone on a hemisphere (same radius) | πrl + 2πr² |
| Cylinder with a cone on top | πrl + 2πrh + πr² (base) |
| Cylinder with a hemisphere at each end | 2πrh + 4πr² |
When a solid is **cut**, two new flat faces appear at each cut.
## Melting, water and wire
- **Melted and made again:** the volume stays the same. Number of small solids = big volume ÷ small volume.
- **A solid dropped in water:** the water that rises has the same volume as the solid.
- **Water flowing in a pipe:** volume in a time = area of the pipe × speed × time.
## Solved sums
E: A toy is a cone on a hemisphere. The radius of both is 3.5 cm and the whole height is 15.5 cm. Find its total surface area. (π = 22/7)
S: Height of the cone = 15.5 − 3.5 = 12 cm
S: l = √(12² + 3.5²) = √156.25 = 12.5 cm
S: Area = πrl + 2πr² = πr(l + 2r) = 22/7 × 3.5 × (12.5 + 7) = 11 × 19.5 = **214.5 cm²**
%% sqrt(144+3.5**2) == 12.5; 22/7*3.5*19.5 == 214.5

E: A metal sphere of radius 6 cm is melted and made into small cones of radius 2 cm and height 3 cm. How many cones are made?
S: $\dfrac{\frac{4}{3}\pi \times 6^3}{\frac{1}{3}\pi \times 2^2 \times 3} = \dfrac{288\pi}{4\pi}$ = **72**
%% (4/3*216)/(1/3*4*3) == 72

E: A pipe is 21 cm long. Its outer diameter is 10 cm and its inner diameter is 6 cm. Find the volume of the metal.
S: R = 5, r = 3. Volume = 22/7 × (25 − 9) × 21 = 66 × 16 = **1056 cm³**
%% 22/7*16*21 == 1056

E: A solid sphere of radius 3 cm is put in a cylinder of radius 6 cm that has some water in it. The sphere is fully under water. By how much does the water rise?
S: π × 6² × h = 4/3 × π × 3³, so 36h = 36 and h = **1 cm**
%% (4/3*27)/36 == 1

>> Keep π as a letter until the last step; it often cancels. Check whether you are given the radius or the **diameter**.

Q3: A cylinder has radius 7 cm and height 10 cm. Find its total surface area and its volume. (π = 22/7)
A: T.S.A. = 2 × 22/7 × 7 × 17 = **748 cm²**
A: Volume = 22/7 × 49 × 10 = **1540 cm³**
%% 2*22/7*7*17 == 748; 22/7*49*10 == 1540
Q3: The surface area of a sphere is 616 cm². Find its radius and its volume. (π = 22/7)
A: 4 × 22/7 × r² = 616, so r² = 49 and r = **7 cm**
A: Volume = 4/3 × 22/7 × 343 = **1437.33 cm³**
%% 4*22/7*49 == 616; 4/3*22/7*343 ~= 1437.33
Q3: A cone has radius 5 cm and height 12 cm. Find its slant height and its volume. (π = 3.14)
A: l = √(25 + 144) = **13 cm**
A: Volume = ⅓ × 3.14 × 25 × 12 = **314 cm³**
%% sqrt(169) == 13; 3.14*25*12/3 == 314
Q3: A solid cylinder of radius 6 cm and height 18 cm is melted into balls of radius 3 cm. How many balls are made?
A: π × 36 × 18 ÷ (4/3 × π × 27) = 648 ÷ 36 = **18**
%% 36*18/(4/3*27) == 18
Q4: A tent is a cylinder of height 3 m with a cone on top. The radius is 14 m and the whole height is 13.5 m. Find the area of canvas needed. (π = 22/7)
A: Height of the cone = 10.5 m. l = √(10.5² + 14²) = √306.25 = 17.5 m
A: Canvas = πrl + 2πrh = 22/7 × 14 × (17.5 + 6) = 44 × 23.5 = **1034 m²**
%% sqrt(10.5**2+196) == 17.5; 44*23.5 == 1034
