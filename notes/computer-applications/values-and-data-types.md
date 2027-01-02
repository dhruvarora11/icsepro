# Values and Data Types
> Every value in Java has a type. Learn the eight primitive types with their sizes, then the rules for changing one type into another.
## Tokens
Token :: The smallest part of a program that has a meaning.
| Token | Examples |
|---|---|
| **Keyword** | class, int, if, static |
| **Identifier** | marks, Student, sum1 |
| **Literal** | 25, 3.14, 'A', "Hello", true |
| **Operator** | +, =, <, && |
| **Separator** (punctuator) | ; , ( ) { } [ ] . |
Keyword :: A word with a fixed meaning in Java. It cannot be used as a name.
Identifier :: A name we give to a variable, a method or a class.
Literal :: A fixed value written in the program.
**Rules for names:** letters, digits, `_` and `$` only. It cannot start with a digit, be a keyword or have a space.

| Name | Good? |
|---|---|
| total_1 | yes |
| 1total | no, it starts with a digit |
| simple interest | no, it has a space |
| double | no, it is a keyword |
## The eight primitive types
| Type | Size | Keeps | Default |
|---|---|---|---|
| byte | 1 byte | whole numbers, −128 to 127 | 0 |
| short | 2 bytes | whole numbers, −32,768 to 32,767 | 0 |
| int | 4 bytes | whole numbers, about ±214 crore | 0 |
| long | 8 bytes | bigger whole numbers | 0L |
| float | 4 bytes | decimal numbers, about 7 digits | 0.0f |
| double | 8 bytes | decimal numbers, about 15 digits | 0.0d |
| char | 2 bytes | one letter or sign | '\u0000' |
| boolean | 1 bit | true or false | false |
%% 2**7-1 == 127; 2**15-1 == 32767; 2**31-1 == 2147483647
!! Sizes in bytes: **byte 1, short 2, char 2, int 4, float 4, long 8, double 8**.
1 byte = 8 bits, so an int has 32 bits.
Java uses **Unicode** for characters, so a char takes 2 bytes and can hold letters of any language.
| Value | Type |
|---|---|
| 45 | int |
| 45L | long |
| 4.5 | double |
| 4.5f | float |
| 'x' | char |
| "x" | String |
## ASCII codes
ASCII code :: A number that stands for a character.
| Characters | Codes |
|---|---|
| '0' to '9' | 48 to 57 |
| 'A' to 'Z' | 65 to 90 |
| 'a' to 'z' | 97 to 122 |
| space | 32 |
%% 65+25 == 90; 97+25 == 122; 97-65 == 32
Small letter = capital letter + 32.
## Changing types
Implicit conversion :: Java changes a smaller type into a bigger one by itself. It is also called widening or coercion.
Explicit conversion :: We force the change by writing the type in brackets. It is also called type casting or narrowing.
=> byte | short | int | long | float | double
A char also goes to int. In an expression, the **answer has the type of the biggest part**. A byte, short or char becomes an int first.
```java
int a = 7;
double d = a;            // implicit
int b = (int) 9.87;      // explicit
char c = (char) 66;
int e = 'A' + 2;
System.out.println(d + " " + b + " " + c + " " + e);
System.out.println((char) ('A' + 2));
```
```out
7.0 9 B 67
C
```
E: What is the type of the answer? `int a; float b; double c; char d;` (a) a + b (b) a * c (c) d + a
S: (a) float (b) double (c) int
## Variables and constants
Variable :: A named place in memory whose value can change.
Constant :: A value that cannot change. Java marks it with `final`: `final double PI = 3.14159;`
- **Declaration:** `int n;`
- **Initialisation:** `n = 10;` or both together: `int n = 10;`
- Static initialisation gives a fixed value. Dynamic initialisation works it out while the program runs: `int s = a + b;`
## Escape sequences
| Write | It gives |
|---|---|
| \n | a new line |
| \t | a tab space |
| \\\\ | a backslash |
| \" | a double quote |
| \' | a single quote |
```java
System.out.println("Name:\tAsha\nClass:\t10");
System.out.println("He said \"Hi\"");
```
```out
Name:	Asha
Class:	10
He said "Hi"
```
>> A word in double quotes is a String, one letter in single quotes is a char. `'AB'` is an error.

Q2: Name the data type you would use for (a) a pupil's name, (b) the price of a book, (c) whether a pupil passed.
A: (a) String (b) double (c) boolean
Q2: How many bytes do these take: char, int, double, long?
A: char 2, int 4, double 8, long 8.
Q2: What is type casting? Give an example.
A: Forcing a value into another type by writing the type in brackets: `int x = (int) 7.9;` gives 7.
Q2: Write the output of `System.out.println((int) 'B' + 1);` and `System.out.println((char) 100);`
A: 67 and d
Q2: Which of these are not valid names? `_sum`, `2nd`, `class`, `totalMarks`
A: `2nd` (starts with a digit) and `class` (a keyword).
Q2: What is the difference between 'A' and "A"?
A: 'A' is a char. "A" is a String with one letter.
