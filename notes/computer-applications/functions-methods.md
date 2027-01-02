# Functions (Methods)
> A method is a named piece of work. You write it once and call it as often as you need. Know the words (actual, formal, pure, impure, static), and how to write overloaded methods: that program comes often.
## Parts of a method
Method (function) :: A named block of code that does one job. It can take values and give one back.
```text
public static int add(int a, int b)      <- header (prototype)
|      |      |   |   |
|      |      |   |   parameters
|      |      |   name
|      |      return type
|      static: called without an object
access specifier
{
    return a + b;                         <- body
}
```
Prototype :: The first line of a method: specifier, return type, name and parameters.
Signature :: The name of a method with the number and types of its parameters. The return type is not in it.
**Why methods?** The program is in small parts (modular), code is used again, and errors are easier to find.
## return
return :: A statement that ends a method and sends a value back.
- If the return type is `int`, the method must end with `return` and an int.
- `void` means that nothing comes back.
- A method can give back only **one** value.
- Any statement after return in the same block is never reached.
## Calling a method
```java
class Demo
{
    int square(int n)                   // non-static
    {
        return n * n;
    }
    static int cube(int n)              // static
    {
        return n * n * n;
    }
    public static void main(String args[])
    {
        Demo ob = new Demo();
        int s = ob.square(5);           // needs an object
        int c = cube(2);                // no object needed
        System.out.println(s + " " + c);
    }
}
```
```out
25 8
```
Actual parameter :: A value in the **call** of a method, such as 5 in square(5).
Formal parameter :: A variable in the **header** of a method, such as n in square(int n).
| | Static method | Non-static method |
|---|---|---|
| Word static | yes | no |
| Called with | the class name, or only its name | an object |
| Can use directly | only static variables | all variables |
## Call by value and call by reference
Call by value :: A copy of the value is sent. Changes in the method do not touch the actual parameter. Primitive types work like this.
Call by reference :: The address of an object or array is sent. Changes in the method also change the original.
```java
class Calls
{
    void change(int x, int a[])
    {
        x = x + 10;
        a[0] = a[0] + 10;
    }
    public static void main(String args[])
    {
        Calls ob = new Calls();
        int n = 5;
        int arr[] = {5};
        ob.change(n, arr);
        System.out.println(n + " " + arr[0]);
    }
}
```
```out
5 15
```
!! **Primitive values are copied. Arrays and objects are passed by reference.**
## Pure and impure methods
Pure method :: A method that does not change the state of any object. It only gives back a value. It is also called an accessor.
Impure method :: A method that changes the state of an object. It is also called a mutator.
| Pure | Impure |
|---|---|
| `int getMarks() { return marks; }` | `void setMarks(int m) { marks = m; }` |
## Method overloading
Method overloading :: Having two or more methods with the same name but different parameters. It is a form of polymorphism.
**Different** means: another number of parameters, or other types, or another order of types. A different return type alone is **not** enough.
E: Write a class with overloaded methods `area`: for a square (one int), a rectangle (two ints) and a circle (one double).
```java
class Shapes
{
    int area(int s)
    {
        return s * s;
    }
    int area(int l, int b)
    {
        return l * b;
    }
    double area(double r)
    {
        return 3.14 * r * r;
    }
    public static void main(String args[])
    {
        Shapes ob = new Shapes();
        System.out.println(ob.area(4));
        System.out.println(ob.area(4, 6));
        System.out.println(ob.area(2.0));
    }
}
```
```out
16
24
12.56
```
Java looks at the values in the call and picks the method that fits.
## Overloading with series
E: `void series(int n)` prints 1 + 2 + … + n. `void series(int x, int n)` prints x + x² + … to n terms.
```java
class Ser
{
    void series(int n)
    {
        int s = 0;
        for (int i = 1; i <= n; i++)
            s = s + i;
        System.out.println(s);
    }
    void series(int x, int n)
    {
        double s = 0;
        for (int i = 1; i <= n; i++)
            s = s + Math.pow(x, i);
        System.out.println(s);
    }
    public static void main(String args[])
    {
        Ser ob = new Ser();
        ob.series(5);
        ob.series(2, 4);
    }
}
```
```out
15
30.0
```
%% 2+4+8+16 == 30

>> Copy the prototype from the question word for word. If it says `int`, return the answer; if it says `void`, print it inside the method.

Q2: Write the prototype of a method `check` that takes a char and an int, and gives true or false.
A: `boolean check(char c, int n)`
Q2: What is the difference between actual and formal parameters?
A: Actual parameters are the values in the method call. Formal parameters are the variables in the method header that take them.
Q2: What is the difference between a pure and an impure method?
A: A pure method only gives back a value and changes nothing. An impure method changes the state of the object.
Q2: Can `int sum(int a, int b)` and `double sum(int a, int b)` be in the same class? Why?
A: No. They have the same name and the same parameters. A different return type is not enough for overloading.
Q2: Why is main static?
A: So that Java can call it without making an object of the class.
Q5: Write a class with a method `int sumDigits(int n)` that returns the sum of the digits of n, and a main method that prints it for 4705.
A: The method returns the sum; main prints it.
```java
class Digits
{
    int sumDigits(int n)
    {
        int s = 0;
        while (n > 0)
        {
            s = s + n % 10;
            n = n / 10;
        }
        return s;
    }
    public static void main(String args[])
    {
        Digits ob = new Digits();
        System.out.println("Sum = " + ob.sumDigits(4705));
    }
}
```
```out
Sum = 16
```
