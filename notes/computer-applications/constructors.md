# Constructors
> A constructor gives the first values to an object. It has the same name as the class, no return type, and it runs by itself when you write `new`.
## What it is
Constructor :: A special member method with the same name as the class. It gives the instance variables their first values when an object is made.
!! A constructor has **the same name as its class** and **no return type, not even void**.
**Features:**
- It runs by itself when an object is made with `new`.
- It is called only once for each object.
- It is mostly public.
- There can be many of them in one class.
```java
class Book
{
    String title;
    double price;
    Book()                         // default constructor
    {
        title = "";
        price = 0.0;
    }
    Book(String t, double p)       // parameterised constructor
    {
        title = t;
        price = p;
    }
    void show()
    {
        System.out.println("[" + title + "] " + price);
    }
    public static void main(String args[])
    {
        Book b1 = new Book();
        Book b2 = new Book("Science", 450);
        b1.show();
        b2.show();
    }
}
```
```out
[] 0.0
[Science] 450.0
```
## Types of constructors
Default constructor :: A constructor with no parameters. If a class has no constructor at all, Java gives it one.
Parameterised constructor :: A constructor that takes values and puts them into the instance variables.
Constructor overloading :: Having two or more constructors in one class, with different parameters.
| Call | Runs |
|---|---|
| `new Book()` | the default constructor |
| `new Book("Science", 450)` | the one with a String and a double |
| `new Book(450)` | error: no such constructor |
Take care: as soon as you write **any** constructor, Java no longer gives the free one. Then `new Book()` is an error unless you write it.

**Default values** if you give none: int 0, double 0.0, char '\u0000', boolean false, String null.
## this
this :: The word for the present object. `this.a` is the instance variable a of this object.
It is needed when a parameter has the **same name** as the instance variable.
```java
class Point
{
    int x, y;
    Point(int x, int y)
    {
        this.x = x;
        this.y = y;
    }
    public static void main(String args[])
    {
        Point p = new Point(3, 8);
        System.out.println(p.x + ", " + p.y);
    }
}
```
```out
3, 8
```
Without this, `x = x` would copy the parameter into itself, and the object would keep 0.
## Constructor and method
| | Constructor | Method |
|---|---|---|
| Name | same as the class | any name |
| Return type | none | always one (or void) |
| Called | by itself, with new | by its name, with an object |
| How often | once for an object | as often as you like |
| Work | first values | any work |
## Which runs first?
Follow main line by line. The object made first runs its constructor first.
```java
class Lamp
{
    Lamp()
    {
        System.out.println("Lamp is off");
    }
    Lamp(int w)
    {
        System.out.println("Lamp of " + w + " W");
    }
    public static void main(String args[])
    {
        Lamp a = new Lamp(9);
        Lamp b = new Lamp();
    }
}
```
```out
Lamp of 9 W
Lamp is off
```
## A full question
E: Define a class Employee with the member variables name and basic. A parameterised constructor gives them values. `compute()` finds the net salary: basic + 20% DA + 10% HRA − 8% PF. `display()` prints the name and the net salary.
```java
class Employee
{
    String name;
    double basic, net;
    Employee(String n, double b)
    {
        name = n;
        basic = b;
        net = 0.0;
    }
    void compute()
    {
        double da = basic * 20 / 100;
        double hra = basic * 10 / 100;
        double pf = basic * 8 / 100;
        net = basic + da + hra - pf;
    }
    void display()
    {
        System.out.println("Name: " + name);
        System.out.println("Net salary: " + net);
    }
    public static void main(String args[])
    {
        Employee e = new Employee("Nisha", 20000);
        e.compute();
        e.display();
    }
}
```
```out
Name: Nisha
Net salary: 24400.0
```
%% 20000*1.22 == 24400
| Name | Data type | Purpose |
|---|---|---|
| name | String | name of the employee |
| basic | double | basic salary |
| net | double | net salary |
| da, hra, pf | double | allowances and deduction |

^ The variable description for this program.
>> Write `new ClassName(…)` with a value for each parameter, in the right order and of the right type.

Q2: Write two features of a constructor.
A: It has the same name as its class. It has no return type.
Q2: Write two differences between a constructor and a method.
A: A constructor has the class name and no return type; a method has any name and a return type. A constructor runs by itself with new; a method must be called.
Q2: What is constructor overloading? Why is it useful?
A: Having more than one constructor with different parameters. Objects can then be made in different ways.
Q2: A class has `Cube(int s)` as its only constructor. Why is `Cube c = new Cube();` an error?
A: Java gives a default constructor only when a class has none. Here one was written, so the default one does not exist.
Q2: `void Sum() { a = 0; }` is in the class Sum. Is it a constructor?
A: No. It has the return type void, so it is a simple method.
Q2: Write a parameterised constructor for a class Circle with the instance variable `double r`.
A: `Circle(double x) { r = x; }`
