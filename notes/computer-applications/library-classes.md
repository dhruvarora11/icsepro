# Library Classes
> Each primitive type has a class that wraps it. These wrapper classes change words into numbers, and the class Character tells you what kind of letter you have.
## Wrapper classes
Wrapper class :: A class that holds a primitive value as an object. It is in the package java.lang.
| Primitive | Wrapper class |
|---|---|
| byte | Byte |
| short | Short |
| int | **Integer** |
| long | Long |
| float | Float |
| double | Double |
| char | **Character** |
| boolean | Boolean |
!! Only two names are not the same word: **int → Integer** and **char → Character**. Every wrapper class starts with a capital letter.
**Why we need them:** to change a String into a number, to check characters, and to use a primitive value where an object is needed.
## Autoboxing and unboxing
Autoboxing :: Java changes a primitive value into an object of its wrapper class by itself.
Unboxing :: Java takes the primitive value out of a wrapper object by itself.
```java
Integer a = 25;        // autoboxing: int to Integer
int b = a;             // unboxing: Integer to int
Character c = 'x';     // autoboxing
System.out.println(a + b);
```
```out
50
```
## From words to numbers
| Method | Gives | Example | Answer |
|---|---|---|---|
| Integer.parseInt(s) | int | Integer.parseInt("45") | 45 |
| Long.parseLong(s) | long | Long.parseLong("9000") | 9000 |
| Float.parseFloat(s) | float | Float.parseFloat("2.5") | 2.5 |
| Double.parseDouble(s) | double | Double.parseDouble("7") | 7.0 |
```java
String a = "12", b = "30";
System.out.println(a + b);
System.out.println(Integer.parseInt(a) + Integer.parseInt(b));
System.out.println(Double.parseDouble("12.5") * 2);
```
```out
1230
42
25.0
```
`"12" + "30"` joins two words. After parseInt it is a real sum.
NumberFormatException :: The runtime error when the word is not a number, such as `Integer.parseInt("12a")`.
**Back to a word:** `String.valueOf(45)` or `Integer.toString(45)` or `"" + 45`.
## Methods of Character
| Method | True when ch is | Type |
|---|---|---|
| isLetter(ch) | a letter | boolean |
| isDigit(ch) | 0 to 9 | boolean |
| isLetterOrDigit(ch) | a letter or a digit | boolean |
| isUpperCase(ch) | a capital letter | boolean |
| isLowerCase(ch) | a small letter | boolean |
| isWhitespace(ch) | a space, a tab or a new line | boolean |
| toUpperCase(ch) | it gives the capital letter | char |
| toLowerCase(ch) | it gives the small letter | char |
```java
System.out.println(Character.isLetter('7') + " " + Character.isDigit('7'));
System.out.println(Character.isLetterOrDigit('?'));
System.out.println(Character.toUpperCase('b'));
System.out.println(Character.toUpperCase('b') + 1);
System.out.println((char) (Character.toLowerCase('M') + 1));
```
```out
false true
false
B
67
n
```
In a sum a char turns into its code: 'B' is 66, and 66 + 1 = 67.
%% 66+1 == 67
## A class as a composite type
User-defined data type :: A class that we write ourselves. It becomes a new type, and we can declare variables of it.
| | Primitive type | Class type |
|---|---|---|
| Example | int | Student, Integer, String |
| Holds | one value | many values and methods |
| First letter | small | capital |
## A full program
E: Read a sentence. Count its capital letters, small letters, digits, spaces and other signs.
```java
import java.util.*;
class CountKinds
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        System.out.println("Enter a sentence");
        String s = sc.nextLine();
        int up = 0, low = 0, dig = 0, sp = 0, oth = 0;
        for (int i = 0; i < s.length(); i++)
        {
            char ch = s.charAt(i);
            if (Character.isUpperCase(ch))
                up++;
            else if (Character.isLowerCase(ch))
                low++;
            else if (Character.isDigit(ch))
                dig++;
            else if (Character.isWhitespace(ch))
                sp++;
            else
                oth++;
        }
        System.out.println("Capital " + up + ", small " + low);
        System.out.println("Digits " + dig + ", spaces " + sp + ", others " + oth);
    }
}
```
%% in: ICSE Board 2027!
```out
Enter a sentence
Capital 5, small 4
Digits 4, spaces 2, others 1
```
>> Call these methods with the class name: `Character.isDigit(ch)`. `ch.isDigit()` is wrong. And the return type is **boolean**, with a small b.

Q2: Name the wrapper class of (a) int, (b) char, (c) double.
A: (a) Integer (b) Character (c) Double
Q2: What is the difference between autoboxing and unboxing? Give an example.
A: Autoboxing changes a primitive into an object: `Integer a = 5;`. Unboxing is the other way: `int b = a;`.
Q2: Write the output: `System.out.println(Integer.parseInt("20") + "5");`
A: 205. parseInt gives 20, but + with a String joins.
Q2: Write the output: `Character.isWhitespace(' ')` and `Character.toLowerCase('Q')`
A: true and q
Q2: What is the return type of (a) Long.parseLong("5"), (b) Character.isLetter('a')?
A: (a) long (b) boolean
Q2: Write a statement that changes the String `s = "98.6"` into a double.
A: `double d = Double.parseDouble(s);`
