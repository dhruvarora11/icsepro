# Electro-magnetism
> A current makes a magnetic field, a magnet can push a current, and a changing magnetic field can make a current. Motor, generator and transformer come from these three ideas.
## A current makes a magnetic field
**Oersted's experiment.** A compass needle near a wire turns when a current flows. If the current is reversed, the needle turns the other way. So a current has a magnetic field round it.
Right hand thumb rule :: Hold the wire in the right hand with the thumb along the current. The fingers then curl in the direction of the magnetic field.
```draw 320 170 Magnetic field round a straight wire and round a loop
c.b 80 76 20
c.b 80 76 38
c.b 80 76 56
C.r 80 76 7
f.r 80 76 2
a.b 79 20 74 20 
a.b 81 132 86 132 
t 80 156 current towards you
e.r 236 76 22 52
p.b M170 76H300
p.b M176 32Q230 62 294 30
p.b M176 120Q230 90 294 122
a.b 286 76 302 76 
t 236 156 loop from the side
```
| Current in | Field lines |
|---|---|
| a straight wire | circles round the wire, closer together near it |
| a circular loop | circles near the wire, straight lines at the centre |
| a solenoid | like a bar magnet: straight and equal inside, curved outside |

The field is stronger with **more current** and **nearer** to the wire. For a loop, more turns also make it stronger.
**Poles of a loop:** look at one face. If the current is **anticlockwise**, that face is a **north** pole. If it is **clockwise**, it is a **south** pole.
## Electromagnets
Electromagnet :: A soft iron core that is a magnet only while a current flows in the coil round it.
**To make it stronger:** more turns, more current, or a soft iron core.
| Electromagnet | Permanent magnet |
|---|---|
| soft iron | steel, alnico |
| magnet only while the current flows | always a magnet |
| strength can be changed | strength is fixed |
| poles can be changed over | poles are fixed |
| can be very strong | weaker |

**Uses:** cranes that lift scrap iron, electric bells, relays, MRI machines, taking iron pieces out of wounds.
## Force on a current: the motor
Fleming's left hand rule :: Stretch the thumb, forefinger and middle finger of the left hand at right angles. Forefinger: field. Middle finger: current. Thumb: force, or motion.
The force is greatest when the wire is at **right angles** to the field, and zero when it is **parallel** to it. It is bigger for more current, a stronger field and a longer wire.
DC motor :: A device that changes electrical energy into mechanical energy.
```draw 320 200 A simple DC motor
R.r 14 50 44 74
T 36 92 N
R.b 262 50 44 74
T 284 92 S
z 96 56 224 56 224 116 96 116
l 96 56 224 56
l 96 56 96 116
l 224 56 224 116
l 96 116 148 116
l 224 116 172 116
t 160 48 coil (armature)
l 148 116 148 138
l 172 116 172 138
p.o M146 138A14 14 0 0 0 146 166
p.o M174 138A14 14 0 0 1 174 166
t.o 232 148 split ring
t.o 232 163 commutator
R.g 124 146 8 16
R.g 188 146 8 16
l 128 162 128 186
l 192 162 192 186
t 82 158 brush
t 160 192 to the battery
```
| Part | What it does |
|---|---|
| Coil (armature) | carries the current and turns |
| Permanent magnet | gives a strong field |
| Split ring commutator | reverses the current in the coil after every half turn, so the coil keeps turning **the same way** |
| Carbon brushes | join the battery to the moving rings |

**To make a motor turn faster:** more current, more turns, a bigger coil, or a stronger magnet.
## Electromagnetic induction
Electromagnetic induction :: The making of an e.m.f. in a coil whenever the magnetic field lines linked with it change.
- A magnet pushed into a coil gives a current one way. Pulled out, it gives a current the other way. Held still, it gives none.
- The e.m.f. is bigger if the change is **faster**, the coil has **more turns**, or the magnet is **stronger**.
Fleming's right hand rule :: Stretch the thumb, forefinger and middle finger of the right hand at right angles. Forefinger: field. Thumb: motion of the conductor. Middle finger: induced current.
!! **Left** hand for a **motor** (a current is given, motion comes out). **Right** hand for a **generator** (motion is given, a current comes out).
AC generator :: A device that changes mechanical energy into electrical energy.
| | DC motor | AC generator |
|---|---|---|
| Energy change | electrical to mechanical | mechanical to electrical |
| Rings | **split ring** commutator | two full **slip rings** |
| Works on | force on a current in a field | electromagnetic induction |

Main parts of an AC generator: coil, strong magnet, two slip rings, carbon brushes.
**AC and DC.** Direct current always flows one way. Alternating current changes its direction again and again. In India AC has a frequency of **50 Hz**.
**Why AC is better:** its voltage can be changed easily by a transformer, so it can be sent far with little loss. It is also cheaper to make.
## The transformer
Transformer :: A device that increases or decreases an alternating voltage. It works on electromagnetic induction, and only with AC.
```draw 320 170 A transformer with a primary and a secondary coil
R.g 90 20 140 120
R.w 124 50 72 60
p M84 46C74 46 74 56 90 56H124M84 62C74 62 74 72 90 72H124M84 78C74 78 74 88 90 88H124M84 94C74 94 74 104 90 104H124
p M236 56C246 56 246 64 230 64H196M236 72C246 72 246 80 230 80H196
t 38 62 primary
t 38 76 (AC input)
t 284 64 secondary
t 284 80 (output)
t 160 158 laminated soft iron core
```
= $\dfrac{V_s}{V_p} = \dfrac{N_s}{N_p} = n$ | turns ratio; s secondary, p primary
= $V_p I_p = V_s I_s$ | for a transformer with no energy loss
| | Step-up | Step-down |
|---|---|---|
| Turns | more in the **secondary** | more in the **primary** |
| Voltage | goes up | goes down |
| Current | goes down | goes up |
| Thicker wire in | primary, because its current is bigger | secondary, because its current is bigger |
| Used | at the generating station, in TVs | at a substation, in chargers and door bells |

- The **core is laminated** (thin sheets with varnish between them) to cut down the energy lost by currents in the core.
- A transformer cannot work with **DC**, because a steady current makes no change in the field lines.
## Solved sums
E: A transformer has 500 turns in the primary and 50 in the secondary. The primary is joined to 220 V AC. Find the output voltage. Which kind is it?
S: $V_s$ = 220 × 50 ÷ 500 = **22 V**. It is a **step-down** transformer.
%% 220*50/500 == 22

Q2: State the rule that gives the direction of the force on a current-carrying wire in a magnetic field, and name one device that uses this force.
A: Fleming's left hand rule. The DC motor.
Q2: What is the job of the split ring commutator in a DC motor?
A: It reverses the current in the coil after every half turn, so that the coil goes on turning in the same direction.
Q2: Name the energy change in (a) a DC motor, (b) an AC generator.
A: (a) Electrical to mechanical. (b) Mechanical to electrical.
Q1: Why does a transformer not work with DC?
A: A steady current makes no change in the magnetic field lines, so no e.m.f. is induced in the secondary.
Q2: The current in a loop looks clockwise from your side. Which pole is facing you? How can you make this pole stronger?
A: A south pole. Use more current or more turns.
Q2: State two ways to increase the e.m.f. induced in a coil.
A: Any two: more turns, a stronger magnet, moving the magnet faster.
Q2: Why is the core of a transformer laminated?
A: To cut down the loss of energy by currents in the core.
