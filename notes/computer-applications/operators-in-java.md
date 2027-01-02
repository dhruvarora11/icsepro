# Operators in Java
> Operators do the work in an expression. The marks are in the small things: integer division, the order of work, and ++ before or after a name.
## Kinds of operators
Operator :: A sign that tells Java what to do with the values.
Operand :: A value or variable on which an operator works.
| Kind | Operands | Examples |
|---|---|---|
| Unary | one | ++a, −a, !b |
| Binary | two | a + b, a < b |
| Ternary | three | a > b ? a : b |
## Arithmetic operators
`+  −  *  /  %`
Modulus operator (%) :: It gives the remainder. 17 % 5 is 2.
%% 17%5 == 2
!! **int ÷ int drops the decimal part.** 7 / 2 is 3. But 7 / 2.0 is 3.5.
| Expression | Value |
|---|---|
| 17 / 5 | 3 |
| 17 % 5 | 2 |
| 17.0 / 5 | 3.4 |
| 3 / 5 | 0 |
| −17 % 5 | −2 (the sign of the first number) |
## Increment and decrement
Prefix :: `++a`: first add 1, then use the value.
Postfix :: `a++`: first use the value, then add 1.
```java
int a = 5;
int b = ++a;      // a is 6, b is 6
int c = a++;      // c is 6, a is 7
System.out.println(a + " " + b + " " + c);
int x = 4;
x = x++ + ++x;    // 4 + 6
System.out.println(x);
int m = 6;
m += m++ * 2 + --m;   // 6 + (6*2 + 6)
System.out.println(m);
```
```out
7 6 6
10
24
```
**How to do them:** go from left to right. Write the value under each part, and keep the new value of the variable beside it.
## Short forms
`a += 5` means `a = a + 5`. In the same way `-=`, `*=`, `/=` and `%=`.
In `a *= 2 + 3`, work out the right side first: a = a * (2 + 3).
## Relational operators
`<  >  <=  >=  ==  !=` compare two values. The answer is **true or false**.
`=` gives a value to a variable. `==` asks whether two values are equal.
## Logical operators
| Operator | True when |
|---|---|
| `&&` (and) | both are true |
| OR, written with two upright lines | at least one is true |
| `!` (not) | the condition is false |
OR looks like this: `a > 5 || b > 5`
Java stops early: in `a && b`, if a is false, b is not looked at. In `a || b`, if a is true, b is not looked at.
## Ternary operator
= variable = condition ? value if true : value if false;
```java
int marks = 72;
String r = marks >= 33 ? "Pass" : "Fail";
System.out.println(r);
int p = 8, q = 15;
int big = p > q ? p : q;
System.out.println(big);
```
```out
Pass
15
```
## Order of work
| First to last | |
|---|---|
| 1 | ( ) brackets |
| 2 | ++ and −− and ! |
| 3 | * and / and %: **same rank, left to right** |
| 4 | + and − |
| 5 | < > <= >= |
| 6 | == != |
| 7 | and, then or |
| 8 | ? : |
| 9 | = += −= |
E: Find the value: `int a = 20, b = 6; a % b * 3 + b / 4`
S: a % b = 2, then 2 * 3 = 6. b / 4 = 1. Answer: 6 + 1 = **7**
%% 20%6*3+6//4 == 7
## + with words
If one side is a String, + joins. Java goes from left to right.
```java
System.out.println("Sum: " + 4 + 5);
System.out.println(4 + 5 + " is the sum");
System.out.println("Sum: " + (4 + 5));
System.out.println('A' + 1);
System.out.println("" + 'A' + 1);
```
```out
Sum: 45
9 is the sum
Sum: 9
66
A1
```
## Formulas in Java
| In maths | In Java |
|---|---|
| ab + c | `a * b + c` |
| (a + b)/(a − b) | `(a + b) / (a - b)` |
| ut + ½at² | `u * t + 1.0 / 2 * a * t * t` |
`1 / 2` would give 0, so write `1.0 / 2`.
>> In an output question, write each step on its own line. Steps can bring a mark even if the last number is wrong.

Q2: If a = 5 and b = 9, find `a++ + --b * 2`. What are a and b after it?
A: 5 + 8 × 2 = **21**. After it a = 6 and b = 8.
%% 5+8*2 == 21
Q2: Rewrite with a ternary: `if (n % 2 == 0) s = "Even"; else s = "Odd";`
A: `s = n % 2 == 0 ? "Even" : "Odd";`
Q2: What is printed by `System.out.println(15 / 4 + 15 % 4);`
A: 3 + 3 = 6
%% 15//4+15%4 == 6
Q2: What is the difference between = and == ?
A: = gives a value to a variable. == checks whether two values are equal and gives true or false.
Q2: If x = 3, what is `x += x++ + ++x;`?
A: 3 + (3 + 5) = **11**
%% 3+3+5 == 11
Q2: Write in Java: (x² + y²) / 2xy
A: `(x * x + y * y) / (2 * x * y)`
