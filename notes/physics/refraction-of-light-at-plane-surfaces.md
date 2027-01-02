# Refraction of Light at Plane Surfaces
> Light bends when it goes from one medium into another at an angle, because its speed changes. This one idea explains the glass block, the prism, a pool that looks shallow, and total internal reflection.
## Refraction and its laws
Refraction :: The change in the direction of light when it passes at an angle from one transparent medium into another. The cause is the change in its speed.
```draw 300 190 A ray of light bending towards the normal in glass
R.b 20 90 260 86
d 150 14 150 168
v.p 70 20 150 90
v.p 150 90 192 168
d.g 150 90 228 158
t 62 16 incident ray
t 222 120 refracted ray
t 132 60 i
t 160 124 r
s.g 26 82 air (rarer)
s.g 26 166 glass (denser)
```
| From | To | The speed | The ray bends |
|---|---|---|---|
| rarer, like air | denser, like glass | becomes less | **towards** the normal |
| denser | rarer | becomes more | **away from** the normal |

!! **Laws of refraction.** 1. The incident ray, the refracted ray and the normal at the point of incidence lie in the same plane. 2. For a given pair of media and a given colour, sin i ÷ sin r is constant (Snell's law).
**A ray goes straight on** (undeviated) when it falls along the normal (i = 0°), or when the two media have the same refractive index.
At every surface a small part of the light is also reflected. This is **partial reflection**.
## Refractive index
Refractive index :: The ratio of the speed of light in vacuum (or air) to its speed in the medium. It has no unit.
= µ = c ÷ V | c = 3 × 10⁸ m s⁻¹ in vacuum or air, V is the speed in the medium
= µ = sin i ÷ sin r | i in air, r in the medium
= V = f × λ | speed = frequency × wavelength
| Medium | Speed of light (m s⁻¹) | µ |
|---|---|---|
| vacuum, air | 3 × 10⁸ | 1 |
| water | 2.25 × 10⁸ | 4/3 = 1.33 |
| ordinary glass | 2 × 10⁸ | 3/2 = 1.5 |
| diamond | 1.25 × 10⁸ | 2.4 |
%% 3e8/2.25e8 ~= 1.33; 3e8/2e8 == 1.5; 3e8/1.25e8 == 2.4
!! When light is refracted its **speed and wavelength change**. Its **frequency (colour) does not**.
- µ depends on the medium, its temperature (hotter means a smaller µ) and the colour. µ is greatest for **violet** and least for **red**.
- By the principle of reversibility, µ of glass for air = 1 ÷ µ of air for glass.
## Through a glass block
```draw 320 200 A ray passing through a rectangular glass block
R.b 50 60 220 76
d 120 24 120 100
d 158 96 158 176
v.p 62 14 120 60
v.p 120 60 158 136
v.p 158 136 216 182
d.g 120 60 215 136
t 104 44 i
t 130 84 r
t 170 164 e
s.g 196 110 glass
t 82 14 
```
^ The emergent ray is parallel to the incident ray, so i = e. It is only shifted to one side.
Lateral displacement :: The perpendicular distance between the emergent ray and the path of the incident ray.
It increases with the **thickness** of the block, the **angle of incidence** and the **refractive index**. It is greater for violet than for red.
**Many images in a thick mirror.** Light is reflected at the front surface and again and again inside the glass. The **second** image is the brightest, because most of the light is reflected at the silvered back surface.
## Through a prism
```draw 300 180 A ray passing through a triangular prism
Z.b 150,16 62,160 238,160
v.p 30 120 104 91
v.p 104 91 190 82
v.p 190 82 270 122
d.g 104 91 196 55
d.g 190 82 134 56
t 150 42 A
t.r 176 50 δ
t 86 84 i₁
t 212 82 i₂
```
Angle of deviation (δ) :: The angle between the direction of the incident ray and the direction of the emergent ray.
= i₁ + i₂ = A + δ | A is the angle of the prism
- In a prism the ray bends towards the **base**, twice.
- As the angle of incidence increases, δ first becomes less, reaches a least value, and then becomes more. At the least value i₁ = i₂ and the ray inside is parallel to the base of an equilateral prism.
- δ is greater for a bigger A, for a bigger µ, and for violet light than for red.
## Real and apparent depth
A coin in water looks nearer than it is, a pool looks shallow, and a stick in water looks bent. Light from the bottom bends **away from the normal** as it comes out. Our eyes follow the ray straight back, so we see the image higher up.
```draw 300 190 A coin under water looks nearer the surface than it is
R.b 30 66 240 110
f 130 164 5
f.r 150 124 4
v.p 130 164 168 66
v.p 168 66 222 18
d.r 150 124 168 66
v.p 130 164 130 66
d 130 66 130 20
t 110 168 coin
t.r 116 128 image
t 238 20 eye
s.g 36 82 water
```
= µ = real depth ÷ apparent depth | for an eye straight above
= Shift = real depth × (1 − 1/µ) | how far the object seems to rise
More depth, a bigger µ or violet light gives a bigger shift.
## Total internal reflection
Critical angle (C) :: The angle of incidence in the denser medium for which the angle of refraction in the rarer medium is 90°.
Total internal reflection :: When light in a denser medium meets a rarer one at an angle greater than the critical angle, all of it is reflected back into the denser medium.
= µ = 1 ÷ sin C | C is about 42° for glass, 49° for water and 24° for diamond
%% 1/sin(42) ~= 1.494; 1/sin(48.6) ~= 1.333
!! **Two conditions:** the light must travel **from a denser to a rarer medium**, and the angle of incidence must be **greater than the critical angle**.
```draw 320 190 Three right-angled prisms turning light by 90, by 180 and by 0 degrees
Z.b 20,20 20,110 110,110
v.p 64 150 64 64
v.p 64 64 4 64
t 62 176 90°
Z.b 132,64 222,64 177,109
v.p 156 14 156 88
v.p 156 88 198 88
v.p 198 88 198 14
t 177 176 180°
Z.b 232,104 316,104 274,62
v.p 226 84 252 84
v.p 252 84 274 104
v.p 274 104 296 84
v.p 296 84 318 84
t 274 176 0° (upside down)
```
^ A right-angled glass prism (45°, 90°, 45°). Inside it the light meets the glass at 45°, which is more than 42°, so it is totally reflected.
| | Total internal reflection | Reflection from a plane mirror |
|---|---|---|
| Light reflected | all of it | some is absorbed |
| When | only from denser to rarer, i > C | at any angle, from any medium |
| Image | very bright, never fades | less bright, gets dull as the silvering goes |

**Seen in:** the sparkle of a diamond, mirages, an empty test tube in water that looks silvery, optical fibres, prisms in binoculars and periscopes.
## Solved sums
E: The speed of light in a liquid is 2 × 10⁸ m s⁻¹. Find its refractive index, and the wavelength in it of light that has 600 nm in air.
S: µ = 3 × 10⁸ ÷ 2 × 10⁸ = **1.5**
S: The frequency is the same, so λ = 600 ÷ 1.5 = **400 nm**
%% 3e8/2e8 == 1.5; 600/1.5 == 400

E: A pool is 2.4 m deep. How deep does it look from straight above, and by how much does the bottom seem to rise? (µ of water = 4/3)
S: Apparent depth = 2.4 ÷ 4/3 = **1.8 m**
S: Shift = 2.4 − 1.8 = **0.6 m**
%% 2.4/(4/3) == 1.8

E: A ray falls on one face of a prism of angle 60° at 50° and comes out at 46°. Find the deviation.
S: δ = i₁ + i₂ − A = 50 + 46 − 60 = **36°**
%% 50+46-60 == 36

Q2: Light goes from air into glass. What happens to its speed, its wavelength and its frequency?
A: The speed and the wavelength become less. The frequency stays the same.
Q1: At what angle of incidence does a ray pass from air into glass without bending?
A: 0°, along the normal.
Q2: Write the two conditions for total internal reflection.
A: The light goes from a denser to a rarer medium, and the angle of incidence is greater than the critical angle.
Q2: A coin lies under 12 cm of a liquid of refractive index 1.5. How far does it seem to rise?
A: Apparent depth = 12 ÷ 1.5 = 8 cm, so it seems to rise by **4 cm**.
%% 12-12/1.5 == 4
Q2: The refractive index of air for glass is 1.5. What is the refractive index of glass for air?
A: 1 ÷ 1.5 = 2/3 = **0.67**
%% 1/1.5 ~= .67
Q2: State two things on which the lateral displacement in a glass block depends.
A: Any two: the thickness of the block, the angle of incidence, the refractive index, the colour of the light.
Q1: Why does a diamond sparkle?
A: Its critical angle is small (24°), so light is totally reflected inside it many times.
