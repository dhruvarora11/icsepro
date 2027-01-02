# Household Circuits
> This short chapter is mostly about safety: where the fuse goes, what the earth wire does, and which wire is which colour. It is easy to score full marks here.
## Power comes to the house
=> generating station, 11 kV | step-up transformer, 132 kV | step-down stations | substation near you | your house, 220 V
Power is sent over long distances at a **high voltage**. For the same power the current is then small, so less energy is lost as heat in the wires (loss = I²Rt).
In India the supply in houses is **220 V, 50 Hz**.
**Three wires come to the house:**
| Wire | Potential | New colour | Old colour |
|---|---|---|---|
| Live (L) | 220 V | **brown** | red |
| Neutral (N) | 0 V | **light blue** | black |
| Earth (E) | 0 V | **green or yellow** | green |

=> company fuse | meter (kWh) | main switch | distribution box with fuses or MCBs | circuits in the rooms
The main switch is a **double pole** switch. It cuts off the live and the neutral wire together.
## House wiring: the ring system
In the ring system, live, neutral and earth wires go round the house from the distribution box and come back to it, making a ring. Each appliance is joined **in parallel** to the ring.
**Why parallel and not series:**
- each appliance gets the full 220 V,
- each has its own switch and works on its own,
- if one stops, the others go on,
- adding one more does not make the others weaker.

**Good points of the ring system:** each socket can take a plug of the same size, every plug has its own fuse, thinner and cheaper wire can be used because the current comes from both sides, and a new appliance can be added anywhere on the ring.
## Switch, fuse and MCB
```draw 320 170 A lamp with the switch and the fuse in the live wire
l.r 20 30 70 30
r.r 70 22 40 16
t 90 16 fuse
l.r 110 30 150 30
f 150 30 3
l.r 150 30 184 14
f 190 30 3
t 172 52 switch
l.r 190 30 250 30
l 250 30 250 70
c 250 86 16
l 239 75 261 97
l 261 75 239 97
l.b 250 102 250 140
l.b 250 140 20 140
s.r 20 20 live
s.b 20 132 neutral
t 288 90 lamp
```
!! The **switch and the fuse always go in the live wire**. If the switch were in the neutral wire, the appliance would stop, but it would still be joined to the live wire and could give a shock.
Fuse :: A short piece of wire of low melting point that melts and breaks the circuit when the current becomes more than a safe value.
MCB :: Miniature circuit breaker: a switch that opens by itself when the current is too high. It can be put on again by hand.
- Fuse wire is an alloy of **lead and tin** (about half and half). It needs a **low melting point** and a high resistance. Copper wire must never be used in its place, because it would not melt.
Short circuit :: The live and the neutral wire touch. The resistance is almost zero, so a very large current flows.
Overloading :: Too many appliances on one circuit draw more current than the wires can carry.
| Circuit | Fuse | Used for |
|---|---|---|
| Lighting | 5 A | bulbs, fans, TV |
| Power | 15 A | geyser, AC, heater, iron |
## Two-way (staircase) switch
One lamp is controlled from two places, for example from the bottom and the top of the stairs.
```draw 320 170 Staircase wiring with two two-way switches
s.r 14 24 live
l.r 14 34 60 34
f 60 34 3
l.r 60 34 96 18
f 100 16 3
f 100 52 3
l.r 100 16 200 16
l.r 100 52 200 52
f 200 16 3
f 200 52 3
l.r 240 34 204 18
f 240 34 3
l.r 240 34 280 34
l 280 34 280 64
c 280 80 15
l 270 70 290 90
l 290 70 270 90
l.b 280 95 280 136
l.b 280 136 14 136
s.b 14 128 neutral
t 80 78 switch 1
t 222 78 switch 2
```
^ The lamp glows when both switches touch the same line (both up or both down). Changing any one switch changes the lamp.
## Earthing and the three-pin plug
Earthing :: Joining the metal body of an appliance to the earth by a thick copper wire, so that its potential stays zero.
**What earthing does.** If the live wire touches the metal body, a large current flows through the earth wire, and the fuse melts. Nobody gets a shock.
The body must be joined through the metal, so paint should be removed at that point. Appliances with a plastic body need no earth wire.
```draw 300 180 A three-pin socket seen from the front
q 60 10 180 160
C.n 150 46 14
t 150 76 E (earth)
t.g 150 93 longer and thicker
C.r 192 118 9
t 192 144 L
C.b 108 118 9
t 108 144 N
```
^ A socket seen from the front: earth on top, live on the right, neutral on the left. In a plug with its pins facing you, L and N are the other way round.
**The earth pin is longer**, so the earth joins first and breaks last. **It is thicker**, so it cannot go into the live or the neutral hole.
## Safety rules
- Never touch a switch with wet hands. Impure water conducts.
- Switch off the mains before any repair.
- Use good insulation and the right fuse.
- Use the 15 A socket for a geyser or a heater, never a 5 A socket.
- If somebody gets a shock, switch off the mains first. Do not touch the person with bare hands.
## Solved sums
E: An electric iron is rated 1100 W, 220 V. Which fuse is right: 3 A, 5 A or 10 A?
S: I = P ÷ V = 1100 ÷ 220 = 5 A. The fuse must be a little more than this, so **10 A**.
%% 1100/220 == 5

E: A house uses five 20 W lamps for 5 hours and two 80 W fans for 10 hours every day. Find the energy used in 30 days.
S: Each day: (5 × 20 × 5 + 2 × 80 × 10) = 500 + 1600 = 2100 Wh = 2.1 kWh
S: In 30 days: 2.1 × 30 = **63 kWh**
%% (5*20*5+2*80*10)*30/1000 == 63

Q2: Why is a fuse put in the live wire and not in the neutral wire?
A: When it melts, the appliance is cut off from the high potential. In the neutral wire it would stop the current, but the appliance would stay live and could give a shock.
Q2: State two properties of fuse wire.
A: A low melting point and a high resistance.
Q2: What are the new colours of the live, neutral and earth wires?
A: Brown, light blue, and green or yellow.
Q2: Why is the earth pin of a plug longer and thicker?
A: Longer, so that the appliance is earthed before the current reaches it. Thicker, so that it cannot be pushed into the wrong hole.
Q2: Give two reasons for joining household appliances in parallel.
A: Each gets the full 220 V, and each can be switched on or off without changing the others.
Q1: What is an MCB better at than a fuse?
A: It can be put on again at once. A fuse wire must be replaced.
Q2: Why is electric power sent over long distances at a high voltage?
A: The current is then small, so little energy is lost as heat in the wires.
