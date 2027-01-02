# Nested Loops
> A loop inside a loop. The outer loop counts the **rows**, the inner loop fills each row. Patterns, tables and 2-D arrays all work in this way.
## How it runs
Nested loop :: A loop inside the body of another loop.
Outer loop :: The loop outside. It counts the rows.
Inner loop :: The loop inside. It runs fully for every single turn of the outer loop.
```java
for (int i = 1; i <= 2; i++)
{
    for (int j = 1; j <= 3; j++)
        System.out.print("(" + i + "," + j + ") ");
    System.out.println();
}
```
```out
(1,1) (1,2) (1,3)
(2,1) (2,2) (2,3)
```
= Turns of the inner body = turns of the outer loop × turns of the inner loop | when the inner loop does not depend on i
Here it is 2 × 3 = 6.
%% 2*3 == 6
A clock is a nested loop: the minute hand goes round once for every step of the hour hand.
## The form of a pattern program
!! **print** inside the inner loop. **println()** once after the inner loop ends.
```text
for (i … )            each row
{
    for (j … )        each thing in the row
        print
    println()         go to the next line
}
```
**Three questions for any pattern:**
1. How many rows? That is the outer loop.
2. How many things in row i? That is where the inner loop stops.
3. What is printed: i, j, a count, or a letter?
## Patterns to know
```java
for (int i = 1; i <= 4; i++)
{
    for (int j = 1; j <= i; j++)
        System.out.print(j + " ");
    System.out.println();
}
```
```out
1
1 2
1 2 3
1 2 3 4
```
| Change | You get |
|---|---|
| print i in place of j | 1 / 2 2 / 3 3 3 / 4 4 4 4 |
| print "*" | a triangle of stars |
| outer loop from 4 down to 1 | the triangle upside down |
| inner loop from i down to 1 | 1 / 2 1 / 3 2 1 / 4 3 2 1 |

**Floyd's triangle:** a count that goes on through the rows.
```java
int c = 1;
for (int i = 1; i <= 4; i++)
{
    for (int j = 1; j <= i; j++)
        System.out.print(c++ + " ");
    System.out.println();
}
```
```out
1
2 3
4 5 6
7 8 9 10
```
**Ones and zeros:** (i + j) even gives 1.
```java
for (int i = 1; i <= 4; i++)
{
    for (int j = 1; j <= i; j++)
        System.out.print((i + j) % 2 == 0 ? "1 " : "0 ");
    System.out.println();
}
```
```out
1
0 1
1 0 1
0 1 0 1
```
**With spaces before:** use two inner loops, one for the spaces and one for the signs.
```java
int n = 4;
for (int i = 1; i <= n; i++)
{
    for (int s = 1; s <= n - i; s++)
        System.out.print(" ");
    for (int j = 1; j <= i; j++)
        System.out.print("* ");
    System.out.println();
}
```
```out
   *
  * *
 * * *
* * * *
```
**A word:** row i shows the first i letters.
```java
String w = "ICSE";
for (int i = 0; i < w.length(); i++)
{
    for (int j = 0; j <= i; j++)
        System.out.print(w.charAt(j));
    System.out.println();
}
```
```out
I
IC
ICS
ICSE
```
## break and continue in nested loops
A plain break leaves only the **inner** loop.
Labelled break :: A break with the name of a loop. It leaves that loop, even the outer one.
Labelled continue :: A continue with the name of a loop. It goes to the next turn of that loop.
```java
outer:
for (int i = 1; i <= 3; i++)
{
    for (int j = 1; j <= 3; j++)
    {
        if (i * j == 4)
            break outer;
        System.out.print(i * j + " ");
    }
}
```
```out
1 2 3 2
```
## Nested loops with numbers
All the prime numbers from 2 to 20: the outer loop takes each number, the inner loop counts its factors. Set the counter to 0 **inside** the outer loop.
```java
for (int n = 2; n <= 20; n++)
{
    int c = 0;
    for (int i = 1; i <= n; i++)
        if (n % i == 0)
            c++;
    if (c == 2)
        System.out.print(n + " ");
}
```
```out
2 3 5 7 11 13 17 19
```
>> Before you write a pattern program, write beside each row: row number, how many things, what they are. The loops then write themselves.

Q2: How many times does the inner body run? `for (i = 1; i <= 5; i++) for (j = 1; j <= 4; j++)`
A: 5 × 4 = **20** times.
%% 5*4 == 20
Q2: How many times does it run if the inner loop is `for (j = 1; j <= i; j++)` and i goes from 1 to 5?
A: 1 + 2 + 3 + 4 + 5 = **15** times.
%% 1+2+3+4+5 == 15
Q2: What goes wrong if println is used in the inner loop?
A: Every value comes on a line of its own, so there are no rows.
Q3: Write the loops for this pattern: 5 / 5 4 / 5 4 3 / 5 4 3 2 / 5 4 3 2 1
A: The outer loop is the last number in each row.
```java
for (int i = 5; i >= 1; i--)
{
    for (int j = 5; j >= i; j--)
        System.out.print(j + " ");
    System.out.println();
}
```
```out
5
5 4
5 4 3
5 4 3 2
5 4 3 2 1
```
Q3: Write the loops for a triangle of letters: A / A B / A B C / A B C D
A: A char can be a control variable.
```java
for (char i = 'A'; i <= 'D'; i++)
{
    for (char j = 'A'; j <= i; j++)
        System.out.print(j + " ");
    System.out.println();
}
```
```out
A
A B
A B C
A B C D
```
