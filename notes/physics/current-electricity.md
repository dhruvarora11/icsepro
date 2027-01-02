# Current Electricity
> This is one of the biggest chapters for sums. Learn Ohm's law, resistances in series and parallel, and what a cell does inside. Then add power and energy.
## Charge, current, potential difference
Current (I) :: The rate of flow of charge. Its SI unit is the ampere (A).
Potential difference (V) :: The work done in moving a unit charge from one point to the other. Its SI unit is the volt (V).
Resistance (R) :: The opposition that a conductor offers to the flow of current. Its SI unit is the ohm (Ω).
= I = Q ÷ t | Q charge in coulomb (C), t time in s
= Q = n e | n number of electrons, e = 1.6 × 10⁻¹⁹ C
= V = W ÷ Q | W work in J
An ammeter goes **in series** and has a very low resistance. A voltmeter goes **in parallel** and has a very high resistance.
## Ohm's law
Ohm's law :: The current through a conductor is directly proportional to the potential difference across its ends, if its temperature and other physical conditions stay the same.
= V = I R | V in volt, I in ampere, R in ohm
{"type":"circuit","cell":"6 V","items":["sw:K","rheo","amm",{"par":["res:R","volt"]}]}
^ To check Ohm's law: change the current with the rheostat, and read the ammeter and the voltmeter each time. V ÷ I stays the same.
```draw 320 160 Graph of V against I for an ohmic and a non-ohmic conductor
a 30 130 30 24 V
a 30 130 136 130 I
l.p 30 130 118 34
t 84 152 Ohmic: straight line
a 190 130 190 24 V
a 190 130 296 130 I
p.r M190 130Q262 118 284 34
t 246 152 Non-ohmic: curve
```
!! In a graph with V on the vertical axis and I on the horizontal axis, **slope = resistance**. If I is on the vertical axis, slope = 1 ÷ R.
Ohmic conductor :: A conductor that obeys Ohm's law. Its V and I graph is a straight line through the origin. Example: copper, nichrome, silver.
Non-ohmic conductor :: A conductor that does not obey Ohm's law. Example: a diode, a filament bulb, a junction transistor.
Superconductor :: A substance whose resistance becomes zero at a very low temperature. Example: mercury below 4.2 K.
## What resistance depends on
= R = ρ l ÷ a | ρ specific resistance, l length, a area of cross-section
| If | then the resistance |
|---|---|
| the length is doubled | is doubled |
| the area is doubled | becomes half |
| the radius is doubled | becomes one fourth |
| the metal is heated | increases |
| a semiconductor is heated | decreases |
| manganin or constantan is heated | hardly changes, so they make **standard resistors** |

Specific resistance (ρ) :: The resistance of a wire of unit length and unit area of cross-section of that material. Its SI unit is Ω m.
Specific resistance depends on the **material and the temperature**, not on the size of the wire.
If a wire is **stretched to double its length**, its area becomes half, so its resistance becomes **4 times**. ρ does not change.
%% 2/0.5 == 4
| Wire | Material | Why |
|---|---|---|
| Connecting wire | copper, aluminium | very low resistance |
| Heater coil | nichrome | high specific resistance, does not burn in air |
| Bulb filament | tungsten | very high melting point |
| Fuse | alloy of lead and tin | low melting point |
## Resistances in series and parallel
| | Series | Parallel |
|---|---|---|
| Current | same in each | divides: more in the smaller resistance |
| Potential difference | divides: more across the bigger resistance | same across each |
| Combined resistance | bigger than the biggest | smaller than the smallest |
| If one breaks | all stop | the others go on |
= $R_s$ = R₁ + R₂ + R₃ | in series
= $\dfrac{1}{R_p} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \dfrac{1}{R_3}$ | in parallel
**Series, why:** the current I is the same and V = V₁ + V₂ + V₃. So IR = IR₁ + IR₂ + IR₃, and R = R₁ + R₂ + R₃.
**Parallel, why:** V is the same and I = I₁ + I₂ + I₃. So V/R = V/R₁ + V/R₂ + V/R₃, and 1/R = 1/R₁ + 1/R₂ + 1/R₃.
For two in parallel, R = R₁R₂ ÷ (R₁ + R₂). For n equal resistances R in parallel, the answer is R ÷ n.
## The cell: e.m.f. and internal resistance
Electromotive force (e.m.f., ε) :: The potential difference between the terminals of a cell when no current is drawn from it.
Terminal voltage (V) :: The potential difference between the terminals of a cell when current is drawn from it.
Internal resistance (r) :: The resistance offered by the electrolyte inside a cell to the flow of current.
= I = ε ÷ (R + r) | R outside, r inside the cell
= V = ε − I r | I r is the voltage drop inside the cell
- When a current flows, **V is less than ε**. When the circuit is open, V = ε.
- Internal resistance is less if the plates are bigger, closer together, or if the electrolyte is stronger or warmer.
## Electrical energy and power
= W = Q V = V I t = I² R t = V² t ÷ R | energy in J, t in s
= P = V I = I² R = V² ÷ R | power in W
= Energy in kWh = power in kW × time in hours | 1 kWh = 3.6 × 10⁶ J
Power rating :: The power an appliance uses when it gets the voltage written on it. Example: 100 W, 220 V.
From the rating: R = V² ÷ P, and the greatest safe current = P ÷ V.
- **Series:** the same current, so the bigger resistance gets more power (P = I²R).
- **Parallel:** the same voltage, so the smaller resistance gets more power (P = V²/R).
## Solved sums
E: Resistors of 3 Ω and 6 Ω are in parallel. They are in series with 4 Ω and a 12 V battery with no internal resistance. Find the current from the battery and through the 3 Ω resistor.
S: Parallel part: 3 × 6 ÷ (3 + 6) = 2 Ω. Total = 2 + 4 = 6 Ω
S: I = 12 ÷ 6 = **2 A**
S: Voltage across the parallel part = 2 × 2 = 4 V, so the 3 Ω resistor has 4 ÷ 3 = **1.33 A**
%% 3*6/(3+6) == 2; 12/(2+4) == 2; 4/3 ~= 1.33

E: A cell of e.m.f. 2 V and internal resistance 0.5 Ω is joined to a 3.5 Ω resistor. Find the current and the terminal voltage.
S: I = 2 ÷ (3.5 + 0.5) = **0.5 A**
S: V = 2 − 0.5 × 0.5 = **1.75 V**
%% 2/(3.5+.5) == .5; 2-.5*.5 == 1.75

E: A heater is marked 1100 W, 220 V. Find its resistance, and the cost of using it 2 hours a day for 30 days at ₹6 per kWh.
S: R = V² ÷ P = 220² ÷ 1100 = **44 Ω**
S: Energy = 1.1 × 2 × 30 = 66 kWh. Cost = 66 × 6 = **₹396**
%% 220**2/1100 == 44; 1.1*2*30*6 == 396

>> Redraw the circuit first. Join the parallel parts into one resistor, then add the series parts, step by step.

Q2: A wire of resistance 8 Ω is stretched to double its length. What is its new resistance? What happens to its specific resistance?
A: 32 Ω. The specific resistance does not change.
%% 8*4 == 32
Q2: Why is the terminal voltage of a cell less than its e.m.f. when it gives current?
A: Some voltage (I r) is used in driving the current through the internal resistance of the cell.
Q3: Three resistors of 6 Ω each are joined (a) in series, (b) in parallel. Find the combined resistance in each case.
A: (a) 6 + 6 + 6 = **18 Ω**. (b) 6 ÷ 3 = **2 Ω**
Q3: A bulb is marked 60 W, 240 V. Find the current through it at 240 V, and its resistance.
A: I = 60 ÷ 240 = **0.25 A**. R = 240 ÷ 0.25 = **960 Ω**
%% 60/240 == .25; 240/.25 == 960
Q4: A battery of e.m.f. 15 V and internal resistance 3 Ω is connected to two resistors, 3 Ω and 6 Ω, in series. Find (a) the current, (b) the terminal voltage, (c) the voltage across the 6 Ω resistor.
A: (a) I = 15 ÷ (3 + 6 + 3) = **1.25 A**
A: (b) V = 15 − 1.25 × 3 = **11.25 V**
A: (c) 1.25 × 6 = **7.5 V**
%% 15/12 == 1.25; 15-1.25*3 == 11.25; 1.25*6 == 7.5
Q2: Two bulbs of 40 W and 100 W, both 220 V, are joined in series to the mains. Which glows brighter? Why?
A: The 40 W bulb. Its resistance (V²/P) is bigger, and in series the bigger resistance gets more power.
