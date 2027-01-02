# Refraction through Lens
> A lens bends light to one point or spreads it out. You have to draw ray diagrams, say what the image is like, and use one formula with the right signs.
## Words for lenses
Convex lens :: A lens thicker in the middle than at the edge. It makes parallel light meet, so it is called converging.
Concave lens :: A lens thinner in the middle than at the edge. It spreads parallel light out, so it is called diverging.
Optical centre (O) :: The point on the principal axis of a lens through which a ray passes without changing direction.
Principal axis :: The line through the centres of curvature of the two surfaces of the lens.
Second focus (F₂) :: The point where rays parallel to the principal axis meet after a convex lens, or seem to come from after a concave lens.
First focus (F₁) :: The point from which rays must come (convex), or towards which they must go (concave), to leave the lens parallel to the principal axis.
Focal length (f) :: The distance of the focus from the optical centre.
Focal plane :: The plane through the focus at right angles to the principal axis.
- A lens works like a set of prisms. In a convex lens their bases point to the middle, in a concave lens to the edge. A prism bends light to its base.
- A thicker lens, or one with a greater refractive index, has a shorter focal length.
- If a part of the lens is covered, the full image still forms, but it is **less bright**.
## The three rays you draw with
1. A ray **parallel to the axis** passes through F₂ (convex), or seems to come from F₂ (concave).
2. A ray through the **optical centre** goes straight on.
3. A ray through **F₁** (convex), or going towards F₁ (concave), comes out parallel to the axis.
Two of them are enough to find the image.
```draw 340 190 Convex lens with the object beyond 2F1 makes a small real image between F2 and 2F2
l.g 6 92 334 92
p.b M160 26Q178 92 160 158Q142 92 160 26
a 40 92 40 52 A
t 40 108 B
v.p 40 54 160 54
v.p 160 54 260 130
v.p 40 54 160 92
v.p 160 92 260 124
a.r 242 92 242 119 image
f 110 92 3
f 210 92 3
f 60 92 3
f 260 92 3
t 110 108 F₁
t 66 84 2F₁
t 206 84 F₂
t 272 84 2F₂
t 152 108 O
```
^ Object beyond 2F₁: the image is between F₂ and 2F₂, real, upside down and smaller. This is how a camera works.
## Images in a convex lens
| Object at | Image at | What it is like | Used in |
|---|---|---|---|
| infinity | F₂ | real, upside down, a point | burning glass, telescope |
| beyond 2F₁ | between F₂ and 2F₂ | real, upside down, smaller | camera |
| 2F₁ | 2F₂ | real, upside down, same size | copying at the same size |
| between F₁ and 2F₁ | beyond 2F₂ | real, upside down, bigger | projector |
| F₁ | infinity | real, upside down, very big | spotlight |
| between F₁ and O | same side as the object | **virtual, upright**, bigger | magnifying glass |

!! As the object comes nearer to a convex lens, a real image moves away and gets bigger. Inside F₁ the image becomes virtual and upright.
```draw 340 200 A convex lens used as a magnifying glass
l.g 6 136 334 136
p.b M220 60Q238 136 220 196Q202 136 220 60
a 180 136 180 104 
v.p 180 106 220 106
v.p 220 106 320 149
v.p 180 106 286 185.5
d.r 220 106 100 54.5
d.r 180 106 108 52
a.r 127 136 127 64 
t.r 100 104 image
t 184 152 object
f 150 136 3
f 290 136 3
t 146 154 F₁
t 296 126 F₂
```
^ Magnifying glass: the object is between F₁ and the lens. The image is on the same side, virtual, upright and bigger.
## Images in a concave lens
!! A concave lens always makes a **virtual, upright and smaller** image, on the same side as the object, between F₂ and O. Only an object at infinity has its image at F₂.
```draw 340 170 A concave lens makes a small virtual image
l.g 6 100 334 100
p.b M174 30H206Q190 100 206 160H174Q190 100 174 30
a 70 100 70 50 
v.p 70 52 190 52
v.p 190 52 262 12
d.r 190 52 102 100
v.p 70 52 190 100
v.p 190 100 290 140
a.r 140 100 140 80 
t.r 132 120 image
t 56 84 object
f 102 100 3
t 98 118 F₂
t 200 116 O
```
Used in spectacles for short sight and in the peep-hole of a door.
**To tell them apart:** hold the lens near print. A convex lens makes it bigger. A concave lens makes it smaller.
## Lens formula, magnification and power
**Signs:** measure every distance from the optical centre. Distances along the incident light are **+**, against it are **−**. Heights above the axis are +, below are −.
= 1/f = 1/v − 1/u | u object distance, v image distance, f focal length
= m = v ÷ u = h′ ÷ h | h′ height of the image, h height of the object
= P = 1 ÷ f | f in metres, P in dioptre (D)
Power of a lens :: The amount by which a lens bends light. It is 1 ÷ the focal length in metres.
| | Convex | Concave |
|---|---|---|
| u | always − | always − |
| f and P | + | − |
| v | + if the image is real, − if it is virtual | always − |
| m | − if real, + if virtual | always + and less than 1 |
## Solved sums
E: An object is placed 30 cm from a convex lens of focal length 20 cm. Where is the image, and what is it like?
S: u = −30 cm, f = +20 cm
S: 1/v = 1/f + 1/u = 1/20 − 1/30 = 1/60, so v = **+60 cm**
S: m = v ÷ u = 60 ÷ (−30) = −2. The image is on the other side, **real, upside down and 2 times as big**.
%% 1/(1/20-1/30) == 60; 60/-30 == -2

E: A concave lens of focal length 15 cm forms an image 10 cm from the lens. How far is the object?
S: v = −10 cm, f = −15 cm
S: 1/u = 1/v − 1/f = −1/10 + 1/15 = −1/30, so the object is **30 cm** from the lens.
%% 1/(-1/10+1/15) == -30

E: Find the power of a convex lens of focal length 25 cm.
S: P = 1 ÷ 0.25 = **+4 D**
%% 1/.25 == 4

>> Write u with its minus sign in the very first line. Most wrong answers in this chapter come from forgetting it.

Q2: Where must an object be placed so that a convex lens forms an image of the same size? Is the image real?
A: At 2F₁. Yes, it is real and upside down, at 2F₂.
Q2: The image in a lens is always upright and smaller than the object. Name the lens, and say where the image is.
A: A concave lens. The image is between the focus and the optical centre, on the same side as the object.
Q3: An object 2 cm high is 15 cm from a convex lens of focal length 10 cm. Find the position and the height of the image.
A: 1/v = 1/10 − 1/15 = 1/30, so v = **+30 cm**
A: m = 30 ÷ (−15) = −2, so the image is **4 cm high and upside down**.
%% 1/(1/10-1/15) == 30; 2*30/-15 == -4
Q2: A lens has power −2.5 D. What kind of lens is it, and what is its focal length?
A: Concave. f = 1 ÷ (−2.5) = −0.4 m = **−40 cm**
%% 1/-2.5 == -.4
Q1: Half of a convex lens is covered with black paper. What happens to the image?
A: It is complete, but less bright.
Q2: A magnifying glass is a convex lens. Where should the object be, and why?
A: Between the focus and the optical centre. Only then is the image virtual, upright and bigger.
