# Input in Java
> A program needs values to work on. There are three ways: fix them in the program, pass them to a method, or read them from the keyboard with Scanner. Almost every program in the paper uses Scanner.
## Three ways to give values
| Way | How | When |
|---|---|---|
| Initialisation | `int a = 5;` | the value is known while writing |
| Parameters | `void area(int l, int b)` | the value comes with the method call |
| Scanner | `a = sc.nextInt();` | the user types it while the program runs |
## Using Scanner
Scanner class :: A class in the package java.util that reads what the user types.
!! Three lines to learn: `import java.util.*;`, then `Scanner sc = new Scanner(System.in);`, then `int n = sc.nextInt();`
```java
import java.util.*;
class SimpleInterest
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        System.out.println("Enter principal, rate and time");
        double p = sc.nextDouble();
        double r = sc.nextDouble();
        int t = sc.nextInt();
        double si = p * r * t / 100;
        System.out.println("Interest = " + si);
    }
}
```
%% in: 5000 8 2
```out
Enter principal, rate and time
Interest = 800.0
```
^ The output when the user types 5000, 8 and 2.
%% 5000*8*2/100 == 800
`System.in` is the keyboard (standard input). `System.out` is the screen (standard output).
## Methods of Scanner
| Method | Reads | Gives |
|---|---|---|
| nextInt() | a whole number | int |
| nextLong() | a long whole number | long |
| nextFloat() | a decimal number | float |
| nextDouble() | a decimal number | double |
| nextBoolean() | true or false | boolean |
| next() | **one word**, up to a space | String |
| nextLine() | the **whole line** | String |
| next().charAt(0) | one letter | char |
There is no nextChar(). Use `char ch = sc.next().charAt(0);`

Token (in input) :: One part of what the user types, between two spaces. next() and nextInt() read one token.
| If the user types: New Delhi | You get |
|---|---|
| sc.next() | New |
| sc.nextLine() | New Delhi |
## A trap with nextLine()
nextInt() leaves the Enter key behind. The nextLine() after it reads this empty end of line. So put one extra `sc.nextLine();` between them.
```java
Scanner sc = new Scanner(System.in);
int roll = sc.nextInt();
sc.nextLine();                 // takes the Enter key
String name = sc.nextLine();
System.out.println(roll + " " + name);
```
%% in: 12\nAsha Rao
```out
12 Asha Rao
```
## Reading many values
```java
Scanner sc = new Scanner(System.in);
int sum = 0;
for (int i = 1; i <= 4; i++)
{
    int n = sc.nextInt();
    sum = sum + n;
}
System.out.println("Average = " + sum / 4.0);
```
%% in: 10 15 20 30
```out
Average = 18.75
```
%% 75/4.0 == 18.75
Write 4.0, not 4. An int divided by an int would lose the decimal part.
## Import
import :: A statement that brings a package or a class into the program. It is the first line.
- `import java.util.Scanner;` brings in only Scanner.
- `import java.util.*;` brings in the whole package.
InputMismatchException :: The runtime error you get when the user types a value of the wrong kind, such as a word for nextInt().
Prompt :: A message that tells the user what to type. Always print one before you read.
>> If the question says "using Scanner class", no other way gets full marks. And if it says "accept values as parameters", do not read from the keyboard.

Q2: Write the statement to make a Scanner object named `in`.
A: `Scanner in = new Scanner(System.in);`
Q2: What is the difference between next() and nextLine()?
A: next() reads one word and stops at a space. nextLine() reads the whole line.
Q2: Write a statement to read (a) a decimal number, (b) one letter.
A: (a) `double d = sc.nextDouble();` (b) `char c = sc.next().charAt(0);`
Q1: Which package must be imported for Scanner?
A: java.util
Q5: Write a program that reads the length and breadth of a rectangle and prints its area and perimeter.
A: The program, with input 5 and 3:
```java
import java.util.*;
class Rectangle
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        System.out.println("Enter length and breadth");
        double l = sc.nextDouble();
        double b = sc.nextDouble();
        double area = l * b;
        double per = 2 * (l + b);
        System.out.println("Area = " + area);
        System.out.println("Perimeter = " + per);
    }
}
```
%% in: 5 3
```out
Enter length and breadth
Area = 15.0
Perimeter = 16.0
```
