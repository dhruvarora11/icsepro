# Conditional Constructs
> A program often has to choose. `if … else` can test anything. `switch` is for one value with many fixed choices, like a menu.
## if and else
Conditional construct :: A part of a program that runs only if a condition is true.
| Form | Use |
|---|---|
| if | do something or nothing |
| if … else | one of two |
| if … else if … else | one of many |
| nested if | an if inside another if |
```java
int n = 7;
if (n % 2 == 0)
    System.out.println("Even");
else
    System.out.println("Odd");
```
```out
Odd
```
Without { } only **one** statement belongs to the if. An else goes with the nearest if before it.
Dangling else :: An else for which it is not clear to which if it belongs. Java takes the nearest one. Use { } to change that.
## A ladder of ifs
```java
import java.util.*;
class Electricity
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        System.out.println("Enter units");
        int u = sc.nextInt();
        double bill;
        if (u <= 100)
            bill = u * 2.0;
        else if (u <= 300)
            bill = 100 * 2.0 + (u - 100) * 3.0;
        else
            bill = 100 * 2.0 + 200 * 3.0 + (u - 300) * 5.0;
        System.out.println("Bill = Rs. " + bill);
    }
}
```
%% in: 350
```out
Enter units
Bill = Rs. 1050.0
```
^ First 100 units at ₹2, the next 200 at ₹3, the rest at ₹5. For 350 units: 200 + 600 + 250.
%% 200+600+250 == 1050
!! In slab sums, each rate is only for the units **inside its slab**.
## switch
switch :: A statement that compares one value with many constants and jumps to the one that is equal.
```java
int day = 2;
switch (day)
{
    case 1:
        System.out.println("Monday");
        break;
    case 2:
        System.out.println("Tuesday");
        break;
    default:
        System.out.println("Another day");
}
```
```out
Tuesday
```
| Word | What it does |
|---|---|
| case | one value to compare with |
| break | leaves the switch |
| default | runs when no case fits; it may be left out |
Fall through :: When break is missing, Java goes on into the next cases until it meets a break.
```java
int k = 1;
switch (k)
{
    case 1: System.out.print("A ");
    case 2: System.out.print("B ");
            break;
    case 3: System.out.print("C ");
}
```
```out
A B
```
Sometimes this is useful: `case 'a': case 'e': case 'i': case 'o': case 'u':` all do the same.
## if or switch?
| if … else | switch |
|---|---|
| any condition: <, >, &&, … | only **equal to** |
| all types | int, char, short, byte, String; not double |
| compares anything | each case is a constant |
| slower with many choices | neat for menus |
## Ternary in place of if
`if (a > b) m = a; else m = b;` is the same as `m = a > b ? a : b;`
Order: condition **?** value if true **:** value if false.
System.exit(0) :: A statement that ends the whole program at once.
## Menu driven program
Menu driven program :: A program that shows choices and does what the user picks. It uses switch.
E: Write a menu driven program: 1 area of a circle, 2 area of a square. For a wrong choice print a message.
```java
import java.util.*;
class Menu
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        System.out.println("1. Circle  2. Square");
        int ch = sc.nextInt();
        switch (ch)
        {
            case 1:
                double r = sc.nextDouble();
                System.out.println("Area = " + 3.14 * r * r);
                break;
            case 2:
                double s = sc.nextDouble();
                System.out.println("Area = " + s * s);
                break;
            default:
                System.out.println("Wrong choice");
        }
    }
}
```
%% in: 2 6
```out
1. Circle  2. Square
Area = 36.0
```

>> In a menu question, never forget the default message and the break after every case. Both have marks.

Q2: What happens if break is left out of a switch?
A: Fall through: the statements of the next cases also run, until a break or the end of the switch.
Q2: Write two differences between if and switch.
A: if can test any condition, switch only equality. if works with all types, switch not with double or float.
Q2: Rewrite with if … else: `c = x > 0 ? 1 : -1;`
A: `if (x > 0) c = 1; else c = -1;`
Q2: For which years is `y % 4 == 0 && y % 100 != 0 || y % 400 == 0` true?
A: For leap years.
Q3: Write statements that print the biggest of three different numbers a, b and c.
A: One way:
```java
int a = 12, b = 30, c = 7;
if (a > b && a > c)
    System.out.println(a);
else if (b > c)
    System.out.println(b);
else
    System.out.println(c);
```
```out
30
```
