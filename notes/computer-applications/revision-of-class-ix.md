# Revision of Class IX
> This page is the map of the whole subject: what object oriented programming means, how a Java program is built and run, and the small words the paper asks about. The other chapters go deeper.
## The paper
| Part | What comes | Marks |
|---|---|---|
| Section A | 20 multiple choice questions, and short questions: outputs, errors, rewriting code | 40 |
| Section B | programs, any four | 60 |
%% 40+60 == 100
Each program must have a **variable description** table: name, data type and purpose. It carries marks.
## Object oriented programming (OOP)
Object oriented programming :: A way of writing programs in which data and the methods that use it are kept together in objects.
Procedure oriented programming :: A way of writing programs in which the steps (functions) matter most and data move freely between them.
| | Procedure oriented | Object oriented |
|---|---|---|
| Main thing | functions | data and objects |
| Data | open to all functions | protected inside the object |
| Plan | top to bottom | bottom to top |
| Example | C | Java |
!! Four principles of OOP: **encapsulation, abstraction, inheritance, polymorphism**.
Encapsulation :: Wrapping data and the methods that use them into one unit, the class.
Abstraction :: Showing only what is needed and hiding the details behind it. You drive a car without knowing the engine.
Inheritance :: One class taking over the features of another class. It lets us use code again.
Polymorphism :: One name with many forms, such as several methods with the same name.
| You are asked | The principle |
|---|---|
| A switch works, but the wiring is hidden | abstraction |
| A capsule holds the medicine together | encapsulation |
| A child gets features of the parents | inheritance |
| The same person is a pupil, a captain and a friend | polymorphism |
## How a Java program runs
=> source code (.java) | compiler (javac) | bytecode (.class) | JVM | machine code runs
Source code :: The program as we write it, in Java.
Bytecode :: The code the Java compiler makes. It is the same for every computer.
JVM :: Java Virtual Machine. It reads the bytecode and runs it on one kind of computer.
Compiler :: A program that changes the whole source code at once and lists the errors.
Interpreter :: A program that changes and runs the code one line at a time.
**Platform independent:** the bytecode runs on any computer that has a JVM. "Write once, run anywhere."
JDK = the tools to write and run Java. Kinds of programs: **application** (runs on its own) and **applet** (ran inside a web page).
## The parts of a program
```java
/* This program
   adds two numbers */
class Add
{
    public static void main(String args[])
    {
        int a = 5, b = 7;      // two variables
        int sum = a + b;
        System.out.println("Sum = " + sum);
    }
}
```
```out
Sum = 12
```
| Word | Why it is there |
|---|---|
| class | starts a class |
| public | main can be called from outside the class |
| static | main can run without an object |
| void | main gives nothing back |
| String args[] | words that may be given when the program starts |
| System.out.println() | prints, then goes to a new line |
| System.out.print() | prints and stays on the same line |
**Comments** are for people. Java skips them. `//` one line, `/* … */` many lines, `/** … */` for documents.
## Three kinds of errors
| Error | When | Example |
|---|---|---|
| **Syntax error** | while compiling | a missing ; or a wrong spelling |
| **Runtime error** | while running | dividing by 0, an index that does not exist |
| **Logical error** | never shown; the answer is wrong | + in place of − |
E: Name the kind of error. (a) `int a = 5` with no semicolon. (b) `int x = 10 / 0;` (c) Area written as `l + b`.
S: (a) Syntax error. (b) Runtime error. (c) Logical error.
## Packages
Package :: A group of classes that belong together. `import` brings one into a program.
| Package | For |
|---|---|
| java.lang | String, Math, System. It comes in by itself. |
| java.util | Scanner |
| java.io | reading and writing |
`import java.util.*;` brings in all the classes of java.util.
>> In a program question, write the class, the methods and `main` in full, then the variable description. Indent each block: an examiner can follow it, and so can you.

Q2: Write two differences between a compiler and an interpreter.
A: A compiler changes the whole program at once; an interpreter goes line by line.
A: A compiler lists all the errors together; an interpreter stops at the first one.
Q2: What is bytecode? Who runs it?
A: The code made by the Java compiler, kept in a .class file. The JVM runs it.
Q2: Name the principle: (a) hiding the details, (b) using the code of another class.
A: (a) Abstraction. (b) Inheritance.
Q2: Why is Java called platform independent?
A: The compiler makes bytecode, which is the same everywhere. Any computer with a JVM can run it.
Q2: What is the difference between print() and println()?
A: print() keeps the cursor on the same line. println() moves it to the next line after printing.
Q1: Which package has the Scanner class?
A: java.util
