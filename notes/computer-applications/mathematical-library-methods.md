# Mathematical Library Methods
> The Math class has ready-made methods. For each one, know two things: what it gives, and the **type** of the answer.
## The Math class
Math class :: A class in the package java.lang with methods for mathematics. It needs no import.
Library method :: A method that is already written and comes with Java.
Call a method with the class name: `Math.sqrt(25)`. The methods are static, so no object is made.
## All the methods
| Method | Gives | Example | Answer |
|---|---|---|---|
| pow(a, b) | a to the power b | Math.pow(2, 3) | 8.0 |
| sqrt(a) | square root | Math.sqrt(49) | 7.0 |
| cbrt(a) | cube root | Math.cbrt(27) | 3.0 |
| ceil(a) | next whole number **up** | Math.ceil(4.2) | 5.0 |
| floor(a) | whole number **down** | Math.floor(4.8) | 4.0 |
| round(a) | nearest whole number | Math.round(4.5) | 5 |
| rint(a) | nearest whole number, as double | Math.rint(4.6) | 5.0 |
| abs(a) | value without the minus sign | Math.abs(-9) | 9 |
| max(a, b) | the bigger one | Math.max(4, 9) | 9 |
| min(a, b) | the smaller one | Math.min(4, 9) | 4 |
| random() | a number from 0.0, below 1.0 | Math.random() | 0.37… |
## Type of the answer
!! **pow, sqrt, cbrt, ceil, floor, rint, random always give double.** So Math.sqrt(49) prints 7.0, not 7.
| Method | Type of the answer |
|---|---|
| round(float) | int |
| round(double) | long |
| abs, max, min | the same type as the numbers inside (the bigger type of the two) |
To keep the answer in an int, cast it: `int r = (int) Math.sqrt(49);`
## ceil, floor, round and rint
Think of a number line. Up is to the right.
| Number | ceil | floor | round | rint |
|---|---|---|---|---|
| 4.3 | 5.0 | 4.0 | 4 | 4.0 |
| 4.5 | 5.0 | 4.0 | 5 | 4.0 |
| 5.5 | 6.0 | 5.0 | 6 | 6.0 |
| −4.3 | −4.0 | −5.0 | −4 | −4.0 |
| −4.5 | −4.0 | −5.0 | −4 | −4.0 |
| −4.7 | −4.0 | −5.0 | −5 | −5.0 |
ceil :: It goes up to the nearest whole number on the right: ceil(−4.7) is −4.0.
floor :: It goes down to the nearest whole number on the left: floor(−4.3) is −5.0.
rint :: The nearest whole number as a double. Exactly halfway it takes the **even** one.
```java
System.out.println(Math.ceil(-4.7) + " " + Math.floor(-4.3));
System.out.println(Math.round(-4.5) + " " + Math.round(4.5));
System.out.println(Math.rint(4.5) + " " + Math.rint(5.5));
System.out.println(Math.sqrt(Math.abs(-64)));
System.out.println(Math.pow(6 / 5, 2));
System.out.println(Math.max(-7, -12) + Math.min(3, 2.5));
```
```out
-4.0 -5.0
-4 5
4.0 6.0
8.0
1.0
-4.5
```
6/5 is an int division, so it is 1. Do what is inside the brackets first.
## Random numbers
Math.random() is never 1. To get a whole number from 1 to n:
= int r = (int)(Math.random() * n) + 1;
From a to b: `(int)(Math.random() * (b - a + 1)) + a`. For a die, n = 6.
## Writing formulas
| In maths | In Java |
|---|---|
| √(a² + b²) | `Math.sqrt(a * a + b * b)` |
| x³ + y³ | `Math.pow(x, 3) + Math.pow(y, 3)` |
| ³√x + the value of y without its sign | `Math.cbrt(x) + Math.abs(y)` |
| πr² | `Math.PI * r * r` |
| (−b + √D) ÷ 2a | `(-b + Math.sqrt(d)) / (2 * a)` |
E: Write a program that reads the two short sides of a right triangle and prints the hypotenuse.
```java
import java.util.*;
class Hypotenuse
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble();
        double b = sc.nextDouble();
        double h = Math.sqrt(a * a + b * b);
        System.out.println("Hypotenuse = " + h);
    }
}
```
%% in: 6 8
```out
Hypotenuse = 10.0
```

>> Write the .0 in your answer when the method gives a double. 8 in place of 8.0 can lose the mark.

Q2: Write the output: `Math.ceil(8.1) + Math.floor(8.9)`
A: 9.0 + 8.0 = **17.0**
%% 9+8 == 17
Q2: Write the output: `Math.pow(3, 2) + Math.sqrt(16)`
A: 9.0 + 4.0 = **13.0**
%% 9+4 == 13
Q2: What type does each give? (a) Math.sqrt(25) (b) Math.max(3, 8)
A: (a) double (b) int
Q2: Write the output: `Math.round(6.5)` and `Math.rint(6.5)`
A: 7 and 6.0
Q2: Write in Java: √(x + y) ÷ (x³ − y)
A: `Math.sqrt(x + y) / (Math.pow(x, 3) - y)`
Q2: Write a statement that stores a random whole number from 1 to 10.
A: `int r = (int)(Math.random() * 10) + 1;`
