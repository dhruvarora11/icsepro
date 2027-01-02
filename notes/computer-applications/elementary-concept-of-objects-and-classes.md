# Elementary Concept of Objects and Classes
> A class is a plan; an object is a thing made from the plan. Variables hold what the object **is**, and methods say what it **does**.
## Class and object
Class :: A plan (blueprint) for objects of one kind. It lists the data and the methods.
Object :: A real thing made from a class, with its own values. It is also called an instance.
State :: The values kept in the variables of an object.
Behaviour :: What an object can do: its methods.
Instance variable :: A variable of which every object has its own copy.
| | Class | Object |
|---|---|---|
| What | the plan | the thing made from it |
| Memory for data | none | yes |
| How many | written once | as many as you want |
| Made with | `class` | `new` |
| Example | Car | my red car |

| Object | State (variables) | Behaviour (methods) |
|---|---|---|
| Student | name, class, marks | study(), writeExam() |
| Bank account | number, balance | deposit(), withdraw() |
| Fan | speed, colour | start(), stop() |
## A class with an object
```java
class Student
{
    String name;            // instance variables
    int marks;

    void accept(String n, int m)
    {
        name = n;
        marks = m;
    }
    void display()
    {
        System.out.println(name + " got " + marks);
    }
    public static void main(String args[])
    {
        Student s1 = new Student();
        Student s2 = new Student();
        s1.accept("Asha", 91);
        s2.accept("Ravi", 78);
        s1.display();
        s2.display();
    }
}
```
```out
Asha got 91
Ravi got 78
```
s1 and s2 have their own name and marks. They share the same methods.
## Making an object
```text
Student   s1   =   new   Student();
  |       |         |        |
class   object  operator  constructor
name    name
```
!! Syntax: `ClassName objectName = new ClassName();` and then `objectName.method();`
The word **new** keeps memory for the object. The **dot** operator reaches its variables and methods.
Java treats capital and small letters as different. `s1` and `S1` are two names.
## Other names for a class
| Name | Why |
|---|---|
| **object factory** | many objects are made from one class |
| **user-defined data type** | we make a new type and declare variables of it |
| **composite data type** | it puts many simple types together |
| **abstraction** for a set of objects | it keeps only what they have in common |
Message :: A call to a method of an object, such as `s1.display()`. It can carry values with it.
## Primitive and composite types
Primitive data type :: A simple type built into Java, such as int or char.
Composite data type :: A type made of other types, such as a class, an array or a String.
| | Primitive | Composite |
|---|---|---|
| Made by | Java | made of primitive types |
| Size | fixed | depends on its parts |
| The variable holds | the value | the address of the object |
| Made with new | no | yes (a String may be made without it) |
| Examples | int, double, char | class, array, String |
E: Write a class Box with length, breadth and height, a method to find the volume, and a main method that makes one object.
```java
class Box
{
    int length, breadth, height;
    int volume()
    {
        return length * breadth * height;
    }
    public static void main(String args[])
    {
        Box b = new Box();
        b.length = 4;
        b.breadth = 3;
        b.height = 2;
        System.out.println("Volume = " + b.volume());
    }
}
```
```out
Volume = 24
```

>> Use the class name, variable names and method names **exactly** as the question gives them. Declare the member variables at the top of the class, outside every method.

Q2: Write two differences between a class and an object.
A: A class is a plan, an object is a thing made from it. A class is written once, but many objects can be made.
Q2: Why is a class called an object factory?
A: A class has the plan of the data and the methods. Any number of objects can be made from it.
Q2: Write a statement to make an object named `c1` of the class Circle. Then call its method `area()`.
A: `Circle c1 = new Circle();` and `c1.area();`
Q2: Name two states and two behaviours of a mobile phone.
A: State: battery level, colour. Behaviour: makeCall(), takePhoto().
Q2: What does the word `new` do?
A: It keeps memory for a new object and gives its address. The constructor then runs.
Q2: Write one difference between primitive and composite data types, with an example of each.
A: A primitive type is built into Java and holds one value, like int. A composite type is made of other types, like a class or an array.
