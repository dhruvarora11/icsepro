# Statistics
> You find the mean, the median and the mode, by sums and from graphs. The ogive and the histogram bring many marks, and they are quick if you plot with care.
## Three averages
Mean :: The sum of all the values ÷ the number of values.
Median :: The middle value when the data are in order.
Mode :: The value that comes most often.
Modal class :: The class with the highest frequency.
Median class :: The class in which the middle value lies.
**Median of raw data:** put n values in order. If n is odd it is the value at place (n + 1)/2. If n is even it is the mean of the values at n/2 and n/2 + 1.
E: Find the mean, median and mode of 7, 4, 9, 4, 6, 8, 4, 10.
S: In order: 4, 4, 4, 6, 7, 8, 9, 10. Mean = 52 ÷ 8 = **6.5**
S: Median = (6 + 7) ÷ 2 = **6.5**. Mode = **4**
%% (7+4+9+4+6+8+4+10)/8 == 6.5
## Mean of grouped data
Use the class mark x (the middle of the class) for the whole class.
= $\bar{x} = \dfrac{\sum fx}{\sum f}$ | direct method
= $\bar{x} = A + \dfrac{\sum fd}{\sum f}$ | short-cut method, d = x − A, A is the assumed mean
= $\bar{x} = A + \dfrac{\sum ft}{\sum f} \times i$ | step-deviation method, t = (x − A) ÷ i, i is the class width
E: Find the mean by the step-deviation method.
| Marks | f | x | t = (x − 35) ÷ 10 | f × t |
|---|---|---|---|---|
| 0–10 | 4 | 5 | −3 | −12 |
| 10–20 | 10 | 15 | −2 | −20 |
| 20–30 | 16 | 25 | −1 | −16 |
| 30–40 | 24 | 35 | 0 | 0 |
| 40–50 | 14 | 45 | 1 | 14 |
| 50–60 | 8 | 55 | 2 | 16 |
| 60–70 | 4 | 65 | 3 | 12 |
| | **80** | | | **−6** |
S: Mean = 35 + (−6 ÷ 80) × 10 = 35 − 0.75 = **34.25**
%% 4+10+16+24+14+8+4 == 80; -12-20-16+14+16+12 == -6; 35-6/80*10 == 34.25; (20+150+400+840+630+440+260)/80 == 34.25

**Classes like 1–10, 11–20 (discontinuous):** make them continuous first. Subtract 0.5 from each lower limit and add 0.5 to each upper limit: 0.5–10.5, 10.5–20.5.
## Histogram and mode
Histogram :: A graph of bars without gaps, in which the height of each bar is the frequency of the class.
```draw 320 194 Histogram with the mode marked
a 40 156 40 20
a 40 156 308 156
s.g 46 24 frequency
R.g 40 136 36 20
R.g 76 106 36 50
R.g 112 76 36 80
R.p 148 36 36 120
R.g 184 86 36 70
R.g 220 116 36 40
R.g 256 136 36 20
l.r 148 36 184 86
l.r 184 36 148 76
d.r 164 58 164 156
n.g 34 80 16
n.g 34 40 24
t 76 172 10
t 112 172 20
t 148 172 30
t 184 172 40
t 220 172 50
t 256 172 60
t.g 296 172 marks
t.r 164 190 mode ≈ 34.4
```
^ Take the highest bar. Join its top corners to the top corners of the bars on both sides, crossing over. The crossing gives the mode.
%% 30+(24-16)/(2*24-16-14)*10 ~= 34.44
## Ogive
Cumulative frequency :: The running total of the frequencies up to the end of a class.
Ogive :: The smooth curve of cumulative frequency against the upper class limits.
| Marks less than | 10 | 20 | 30 | 40 | 50 | 60 | 70 |
|---|---|---|---|---|---|---|---|
| Cumulative frequency | 4 | 14 | 30 | 54 | 68 | 76 | 80 |
```draw 320 206 A less than ogive with the median and the quartiles
a 40 176 40 6
a 40 176 310 176
s.g 48 14 cumulative frequency
p.p M40 176C52 175 64 172 76 168S100 158 112 148S136 132 148 116S172 84 184 68S208 48 220 40S244 27 256 24S280 17 292 16
f.p 76 168 3
f.p 112 148 3
f.p 148 116 3
f.p 184 68 3
f.p 220 40 3
f.p 256 24 3
f.p 292 16 3
d.r 40 96 163 96
d.r 163 96 163 176
d.b 40 136 125.5 136
d.b 125.5 136 125.5 176
d.n 40 56 199.5 56
d.n 199.5 56 199.5 176
n.r 36 100 40
n.b 36 140 20
n.n 36 60 60
n.g 36 20 80
t.b 125 192 Q₁
t.r 163 192 median
t.n 202 192 Q₃
t.g 290 192 marks
```
!! Plot the cumulative frequency at the **upper limit** of each class. Start from 0 at the lower limit of the first class. Join with a **smooth curve**, not with a ruler.
| To find | Go to the height | Here (n = 80) |
|---|---|---|
| Lower quartile Q₁ | n ÷ 4 | 20, gives about 24 |
| Median | n ÷ 2 | 40, gives about 34 |
| Upper quartile Q₃ | 3n ÷ 4 | 60, gives about 44 |
%% 20+6/16*10 == 23.75; 30+10/24*10 ~= 34.17; 40+6/14*10 ~= 44.29
Inter-quartile range :: Q₃ − Q₁. It tells how spread out the middle half of the data is.
= Inter-quartile range = Q₃ − Q₁
**How many got more than 45?** Go up from 45 to the curve and across to the axis. Read the number, about 62. Take it from the total: 80 − 62 = 18.
%% 54+5/10*14 ~= 61
>> Write the scale on the page. Draw the dotted lines for the median and quartiles: they bring a mark. Read a value only as well as the scale allows.

Q3: The mean of 6, 8, 5, x and 4 is 7. Find x.
A: 23 + x = 35, so **x = 12**
%% (6+8+5+12+4)/5 == 7
Q2: Find the median of 12, 5, 9, 17, 8, 14.
A: In order: 5, 8, 9, 12, 14, 17. Median = (9 + 12) ÷ 2 = **10.5**
%% (9+12)/2 == 10.5
Q4: Find the mean: classes 0–20, 20–40, 40–60, 60–80 with frequencies 5, 8, 12, 5.
A: Class marks 10, 30, 50, 70: Σfx = 50 + 240 + 600 + 350 = 1240
A: Σf = 30. Mean = 1240 ÷ 30 = **41.33**
%% (50+240+600+350)/30 ~= 41.33
Q2: At which limit of a class do you plot the points of a "less than" ogive?
A: At the upper limit.
Q2: For 200 students, at which heights do you read the median and the upper quartile from an ogive?
A: The median at 100, the upper quartile at 150.
%% 200/2 == 100; 200*3/4 == 150
Q2: How do you find the mode from a histogram?
A: Join the top corners of the highest bar to the top corners of its neighbours, crossing over. From the crossing go straight down to the axis.
