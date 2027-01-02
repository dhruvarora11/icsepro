# Iterative Constructs
> A loop repeats statements. Every loop needs a start, a test and a step. Number programs (digits, primes, factors) all use the same few loops.
## Three loops
Loop (iteration) :: Repeating a set of statements as long as a condition is true.
Control variable :: The variable that decides how many times a loop runs.
| Loop | Test | Use when |
|---|---|---|
| for | before (entry) | you know how many times |
| while | before (entry) | you do not know how many times |
| do … while | after (exit) | it must run **at least once** |
```java
for (int i = 1; i <= 3; i++)
    System.out.print(i + " ");

int j = 1;
while (j <= 3)
{
    System.out.print(j + " ");
    j++;
}

int k = 1;
do
{
    System.out.print(k + " ");
    k++;
} while (k <= 3);
```
```out
1 2 3 1 2 3 1 2 3
```
Entry controlled loop :: The condition is tested before the body. It may not run at all. for and while.
Exit controlled loop :: The condition is tested after the body. It runs at least once. do … while.
!! A `do … while` ends with a **semicolon** after the condition. A `for` or `while` must **not** have one before its body.
## Changing one loop into another
| Part | for | while |
|---|---|---|
| start | first place in ( ) | the line before the loop |
| test | middle place | inside ( ) |
| step | last place | the last line of the body |
E: Change into a while loop: `for (int i = 10; i >= 2; i -= 2) System.out.print(i + " ");`
```java
int i = 10;
while (i >= 2)
{
    System.out.print(i + " ");
    i -= 2;
}
```
```out
10 8 6 4 2
```
## How many times? What is printed?
Make a table with one row for each turn.
```java
int p = 2, n = 0;
while (p < 50)
{
    p = p * p;
    n++;
}
System.out.println(p + " " + n);
```
```out
256 3
```
| Turn | p before | p after | n |
|---|---|---|---|
| 1 | 2 | 4 | 1 |
| 2 | 4 | 16 | 2 |
| 3 | 16 | 256 | 3 |
%% 16*16 == 256
Infinite loop :: A loop that never ends, because its condition never becomes false. Example: `for (;;)`.
Finite loop :: A loop that runs a fixed number of times.
Null (empty) loop :: A loop with no statement in its body. It is used as a delay.
## break and continue
break :: It leaves the loop at once.
continue :: It skips the rest of this turn and goes to the next one.
```java
for (int i = 1; i <= 6; i++)
{
    if (i == 3) continue;
    if (i == 5) break;
    System.out.print(i + " ");
}
```
```out
1 2 4
```
## Digits of a number
`n % 10` gives the last digit. `n / 10` takes it away. Repeat while n > 0.
```java
int n = 253, t = n, sum = 0, rev = 0;
while (t > 0)
{
    int d = t % 10;
    sum = sum + d;
    rev = rev * 10 + d;
    t = t / 10;
}
System.out.println("Sum = " + sum + ", reverse = " + rev);
```
```out
Sum = 10, reverse = 352
```
Keep a **copy** of n. After the loop t is 0.

| Number | Test |
|---|---|
| Palindrome | reverse is equal to the number (121) |
| Armstrong | sum of the cubes of the digits = number (153) |
| Niven (Harshad) | number is divisible by the sum of its digits (126) |
| Spy | sum of digits = product of digits (1124) |
| Special (Krishnamurthy) | sum of the factorials of the digits = number (145) |
| Neon | sum of the digits of the square = number (9) |
%% 1+125+27 == 153; 126%(1+2+6) == 0; 1+1+2+4 == 1*1*2*4; 1+24+120 == 145; 8+1 == 9
## Factors, primes, factorial, HCF
Prime number :: A number with exactly two factors, 1 and itself.
Perfect number :: A number equal to the sum of its factors, leaving itself out: 6 = 1 + 2 + 3.
```java
int n = 13, c = 0;
for (int i = 1; i <= n; i++)
    if (n % i == 0)
        c++;
System.out.println(c == 2 ? "Prime" : "Not prime");

long f = 1;                      // factorial starts from 1
for (int i = 1; i <= 6; i++)
    f = f * i;
System.out.println("6! = " + f);

int a = 24, b = 36;
while (b != 0)
{
    int r = a % b;
    a = b;
    b = r;
}
System.out.println("HCF = " + a);
```
```out
Prime
6! = 720
HCF = 12
```
LCM = a × b ÷ HCF, with the first values of a and b.
## Series
| Series | Loop |
|---|---|
| 1 + 2 + 3 + … + n | `s += i` |
| 1 + 4 + 9 + … + n² | `s += i * i` |
| 1 + 1/2 + 1/3 + … | `s += 1.0 / i` |
| 1 − 2 + 3 − 4 … | add if i is odd, subtract if it is even |
| 0, 1, 1, 2, 3, 5, … (Fibonacci) | `c = a + b; a = b; b = c;` |
>> Start a sum from 0 and a product from 1. Start them **before** the loop, not inside it.

Q2: How many times does this loop run, and what is printed after it? `for (i = 5; i > 0; i -= 2); System.out.println(i);`
A: 3 times (i = 5, 3, 1). It prints −1.
Q2: Write one difference between while and do … while.
A: while tests the condition first and may not run at all. do … while tests it after the body, so it runs at least once.
Q2: A program to find a factorial starts with `int f = 0;`. What is printed for 5? What kind of error is it?
A: 0, because 0 times anything is 0. It is a logical error.
Q2: What is the difference between break and continue?
A: break ends the loop. continue only skips the rest of the present turn.
Q5: Write a program that reads a number and says whether it is an Armstrong number.
A: With input 153:
```java
import java.util.*;
class Armstrong
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        System.out.println("Enter a number");
        int n = sc.nextInt();
        int t = n, s = 0;
        while (t > 0)
        {
            int d = t % 10;
            s = s + d * d * d;
            t = t / 10;
        }
        if (s == n)
            System.out.println("Armstrong number");
        else
            System.out.println("Not an Armstrong number");
    }
}
```
%% in: 153
```out
Enter a number
Armstrong number
```
Q5: Write a program that prints the sum of the series 1/2 + 2/3 + 3/4 + … to n terms.
A: With n = 3:
```java
import java.util.*;
class Series
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double s = 0;
        for (int i = 1; i <= n; i++)
            s = s + (double) i / (i + 1);
        System.out.println("Sum = " + s);
    }
}
```
%% in: 3
```out
Sum = 1.9166666666666665
```
%% 1/2+2/3+3/4 ~= 1.91667
