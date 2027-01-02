# String Handling
> A String is a word or a sentence. Learn the methods with what they give back, then the three loops that solve most programs: letter by letter, word by word, and sorting words.
## Strings
String :: A set of characters in double quotes. It is an object of the class String in java.lang.
String literal :: The text written between double quotes in a program.
The letters are numbered from **0**. The last one has index length() − 1.
| C | O | M | P | U | T | E | R |
|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
A String cannot be changed (it is **immutable**). A method gives a **new** String: write `s = s.trim();` to keep it.
## The methods
In the examples s = "COMPUTER".
| Method | Gives | Example | Answer |
|---|---|---|---|
| length() | int | s.length() | 8 |
| charAt(i) | char | s.charAt(2) | M |
| indexOf(ch) | int: first place | s.indexOf('T') | 5 |
| lastIndexOf(ch) | int: last place | "BANANA".lastIndexOf('A') | 5 |
| substring(i) | String, from i to the end | s.substring(3) | PUTER |
| substring(i, j) | String, from i to **j − 1** | s.substring(1, 4) | OMP |
| toUpperCase() | String | "icse".toUpperCase() | ICSE |
| toLowerCase() | String | s.toLowerCase() | computer |
| trim() | String without spaces at the ends | " hi ".trim() | hi |
| concat(t) | String, joined | "sun".concat("set") | sunset |
| replace(a, b) | String | "level".replace('e', 'o') | lovol |
| equals(t) | boolean | "A".equals("a") | false |
| equalsIgnoreCase(t) | boolean | "A".equalsIgnoreCase("a") | true |
| compareTo(t) | int | "CAT".compareTo("CUT") | −20 |
| compareToIgnoreCase(t) | int | "a".compareToIgnoreCase("B") | −1 |
| startsWith(t) | boolean | s.startsWith("COM") | true |
| endsWith(t) | boolean | s.endsWith("ER") | true |
| String.valueOf(n) | String | String.valueOf(25) | "25" |
%% 65-85 == -20
indexOf and lastIndexOf give **−1** if the letter is not there.
!! `substring(i, j)` stops **before** j. It has j − i letters.
## length and length()
| | For | Example |
|---|---|---|
| **length** | arrays (no brackets) | a.length |
| **length()** | Strings (a method) | s.length() |
## Comparing
compareTo :: It compares two Strings by dictionary order. The answer is 0 if they are equal, negative if the first comes earlier, positive if it comes later.
compareTo finds the first place where the letters differ and takes one code from the other. If one word is only the start of the other, it gives the difference in length.
```java
System.out.println("APPLE".compareTo("APRON"));
System.out.println("SUN".compareTo("SUNDAY"));
System.out.println("best".equals("Best"));
System.out.println("MISSISSIPPI".indexOf('S') + " " + "MISSISSIPPI".lastIndexOf('S'));
System.out.println("EXAMINATION".substring(4, 7) + "EXAM".charAt(1));
```
```out
-2
-3
false
2 6
INAX
```
%% 80-82 == -2; 3-6 == -3
`==` compares the addresses of two Strings, not their letters. Use `equals()`.
## Letter by letter
```java
String s = "Programming";
String rev = "";
int v = 0;
for (int i = 0; i < s.length(); i++)
{
    char ch = s.charAt(i);
    rev = ch + rev;                        // new letter in front
    if ("aeiouAEIOU".indexOf(ch) != -1)
        v++;
}
System.out.println(rev);
System.out.println("Vowels: " + v);
```
```out
gnimmargorP
Vowels: 3
```
Palindrome word :: A word that is the same from both ends, like MADAM. Test: `s.equals(rev)`.
Special word :: A word that starts and ends with the same letter, like COMIC.
**Change small into capital:** `Character.toUpperCase(ch)`. **Next letter:** `(char)(ch + 1)`.
## Word by word
Add one space at the end. A word is complete when you meet a space.
```java
String s = "God helps those who help";
s = s + " ";
String w = "", longest = "";
int count = 0;
for (int i = 0; i < s.length(); i++)
{
    char ch = s.charAt(i);
    if (ch != ' ')
        w = w + ch;
    else
    {
        count++;
        if (w.length() > longest.length())
            longest = w;
        w = "";
    }
}
System.out.println(count + " words, longest: " + longest);
```
```out
5 words, longest: helps
```
For the first letters (initials), print `w.charAt(0)` when a word ends.
## Pig Latin
Pig Latin :: The word is cut before its first vowel. The front part goes to the end, and AY is added: TROUBLE becomes OUBLETRAY.
```java
String w = "TROUBLE";
int p = 0;
while (p < w.length() && "AEIOU".indexOf(w.charAt(p)) == -1)
    p++;
System.out.println(w.substring(p) + w.substring(0, p) + "AY");
```
```out
OUBLETRAY
```
## Arrays of Strings
`String n[] = {"Tara", "Asha", "Neel"};` To sort names, use `compareTo` in place of >. To search, use `equals`.
```java
String n[] = {"Tara", "Asha", "Neel", "Om"};
for (int i = 0; i < n.length - 1; i++)
{
    for (int j = 0; j < n.length - 1 - i; j++)
    {
        if (n[j].compareTo(n[j + 1]) > 0)
        {
            String t = n[j];
            n[j] = n[j + 1];
            n[j + 1] = t;
        }
    }
}
for (int i = 0; i < n.length; i++)
    System.out.print(n[i] + " ");
```
```out
Asha Neel Om Tara
```
>> There is no reverse() method in the class String of your syllabus. Use the loop. And write the inner call first when methods are joined: in `s.trim().length()`, trim works first.

Q2: s = "EXAMINATION". Write the output of s.charAt(3), s.indexOf('N') and s.substring(7).
A: M, 5 and TION
Q2: Write the output: `"sunrise".substring(0, 3).concat("day").toUpperCase()`
A: SUNDAY
Q2: What is the difference between equals() and compareTo()?
A: equals() gives true or false. compareTo() gives a number: 0 if the two are equal, otherwise the difference.
Q2: Write a statement that prints the last letter of the String w.
A: `System.out.println(w.charAt(w.length() - 1));`
Q2: Write the return type of (a) indexOf(), (b) startsWith(), (c) replace().
A: (a) int (b) boolean (c) String
Q5: Write a program that reads a word and says whether it is a palindrome. Capital and small letters count as the same.
A: With the word Madam:
```java
import java.util.*;
class Palin
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        System.out.println("Enter a word");
        String w = sc.next();
        String r = "";
        for (int i = w.length() - 1; i >= 0; i--)
            r = r + w.charAt(i);
        if (w.equalsIgnoreCase(r))
            System.out.println("Palindrome");
        else
            System.out.println("Not a palindrome");
    }
}
```
%% in: Madam
```out
Enter a word
Palindrome
```
