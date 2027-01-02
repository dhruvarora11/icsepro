# Work, Power and Energy
> Work is done when a force moves something. Energy is the capacity to do work, and power is how fast work is done.
> The sums use only a few formulas. Most marks are lost on units and on the angle in W = F S cos θ.
## Work
Work :: The product of the force and the displacement in the direction of the force.
= W = F × S × cos θ | F in N, S in m, θ is the angle between the force and the displacement
| Angle | What it means | Example |
|---|---|---|
| θ = 0° | work is greatest and positive: W = F S | a box pulled along the floor by a level rope |
| θ = 90° | no work at all | a porter walking on a level road with a load on the head; the centripetal force |
| θ = 180° | work is negative | friction; the work of gravity when a body is thrown up |

Work is also zero when the force moves nothing, such as pushing a wall.
= W = m g h | work done in lifting a mass m through a height h
## Units of work and energy
Joule :: The work done when a force of 1 N moves a body 1 m in its own direction.
| Unit | In joules | Where it is used |
|---|---|---|
| erg (CGS) | 1 J = 10⁷ erg | very small amounts |
| calorie | 1 cal = 4.18 J, about 4.2 J | heat |
| kilowatt hour (kWh) | 1 kWh = 3.6 × 10⁶ J | electricity bills |
| electron volt (eV) | 1 eV = 1.6 × 10⁻¹⁹ J | atoms and nuclei |
%% 1000*3600 == 3.6e6
## Power
Power :: The rate of doing work.
= P = W ÷ t | W in J, t in s, P in W
= P = F × v | for a body moving with a steady speed v along the force
- SI unit: **watt** (W). 1 W = 1 J/s. CGS unit: erg/s. 1 W = 10⁷ erg/s.
- 1 kW = 1000 W, 1 MW = 10⁶ W, 1 GW = 10⁹ W. **1 horse power (HP) = 746 W**.
!! Power depends on the work done **and** the time taken. Work does not depend on time. kW is a unit of power, but kWh is a unit of energy.
## Kinetic and potential energy
Energy :: The capacity to do work.
Potential energy :: The energy a body has because of its position or its changed shape.
Kinetic energy :: The energy a body has because it is moving.
= U = m g h | gravitational potential energy
= K = ½ m v² | kinetic energy of a body moving in a line
**Why U = mgh:** the least force needed to lift a body is its weight, mg. Work = force × height = mg × h. This work is stored as potential energy.
**Why K = ½mv²:** a body starting from rest reaches speed v in a distance S, so v² = 2aS and S = v²/2a. Work = F × S = ma × v²/2a = ½mv².
**Forms of kinetic energy:** translational (a car on a road), rotational (a spinning top), vibrational (a wire that is plucked).
!! If the speed is doubled, the kinetic energy becomes **4 times**. If the mass is doubled, it becomes 2 times.
= K = p² ÷ 2m | p = mv is the momentum
## One form changes into another
| Device or event | Energy change |
|---|---|
| Electric motor, fan | electrical to mechanical |
| Generator | mechanical to electrical |
| Microphone | sound to electrical |
| Loudspeaker | electrical to sound |
| Bulb | electrical to heat and light |
| Cell in use | chemical to electrical |
| Cell being charged | electrical to chemical |
| Burning of a candle | chemical to heat and light |
| Photosynthesis | light to chemical |
| Solar cell | light to electrical |
| Steam engine | heat to mechanical |
| Nuclear reactor | nuclear to heat, and then to electrical |
## Conservation of energy
Principle of conservation of energy :: Energy can neither be created nor destroyed. It only changes from one form to another.
**A freely falling body.** A mass m falls from a height h. Take a point where it has fallen x.
| Point | Kinetic energy | Potential energy | Total |
|---|---|---|---|
| top | 0 | mgh | mgh |
| after falling x | ½m(2gx) = mgx | mg(h − x) | mgh |
| just above the ground | ½m(2gh) = mgh | 0 | mgh |

The total stays the same: mgh. This is true only when there is **no friction** of air.
```draw 300 150 A pendulum swinging between A and B through its lowest point O
l 90 12 210 12
d.g 150 12 150 104
l 150 12 84 84
d.g 150 12 216 84
p.p M84 84Q150 124 216 84
f.p 84 84 7
f.p 150 104 7
f.p 216 84 7
t 70 80 A
t 232 80 B
t 150 128 O (lowest point)
```
^ A pendulum: at A and B the bob has only potential energy. At O it has only kinetic energy, and it moves fastest there. In between it has both.
## Solved sums
E: A boy pulls a box 5 m along the floor with a force of 20 N. The rope makes 60° with the floor. Find the work done.
S: W = F S cos θ = 20 × 5 × cos 60° = 20 × 5 × 0.5 = **50 J**
%% 20*5*cos(60) == 50

E: A pump lifts 200 kg of water through 15 m in 10 s. Find its power in kW. (g = 10 m s⁻²)
S: W = m g h = 200 × 10 × 15 = 30 000 J
S: P = 30 000 ÷ 10 = 3000 W = **3 kW**
%% 200*10*15/10 == 3000

E: A ball of mass 0.5 kg falls from rest from a height of 20 m. Using energy, find its speed just before it reaches the ground. (g = 10 m s⁻²)
S: Kinetic energy at the bottom = potential energy at the top: ½ m v² = m g h
S: v² = 2gh = 2 × 10 × 20 = 400, so v = **20 m s⁻¹**
%% sqrt(2*10*20) == 20

E: A car of mass 800 kg speeds up from 10 m s⁻¹ to 20 m s⁻¹. How much work is done by the engine? (No friction.)
S: Work = gain in kinetic energy = ½ × 800 × (20² − 10²)
S: = 400 × 300 = **1.2 × 10⁵ J**
%% .5*800*(20**2-10**2) == 1.2e5

>> Put everything in SI units first: g into kg, cm into m, km/h into m/s (multiply by 5/18).

Q2: A man holds a 20 kg suitcase and waits for a bus for 10 minutes. How much work does he do against gravity? Give a reason.
A: None. The suitcase is not displaced, so the work is zero.
Q2: State the energy change in (a) a loudspeaker, (b) a battery being charged.
A: (a) Electrical to sound. (b) Electrical to chemical.
Q2: Two bodies A and B have the same kinetic energy. The mass of A is 4 times that of B. Find the ratio of their speeds.
A: 4m × vA² = m × vB², so vA² : vB² = 1 : 4 and **vA : vB = 1 : 2**
%% 4*1**2 == 1*2**2
Q3: A machine of 2 HP works for 5 minutes. Find the work done in joules.
A: P = 2 × 746 = 1492 W and t = 300 s
A: W = P × t = 1492 × 300 = **4.476 × 10⁵ J**
%% 2*746*300 == 447600
Q3: A stone of 100 g is thrown straight up with a speed of 30 m s⁻¹. Find (a) its kinetic energy at the start, (b) the greatest height. (g = 10 m s⁻²)
A: (a) K = ½ × 0.1 × 900 = **45 J**
A: (b) mgh = 45, so h = 45 ÷ (0.1 × 10) = **45 m**
%% .5*.1*900 == 45; 45/(.1*10) == 45
Q1: Which is the bigger amount of energy: 1 kWh or 3000 kJ?
A: 1 kWh, because it is 3600 kJ.
