# Encapsulation
> Encapsulation keeps data safe inside a class. Access specifiers say who may use a member, and the place where a variable is declared says how long it lives.
## What it is
Encapsulation :: Wrapping the data and the methods that use them into one unit, a class, so that the data are safe from outside.
Data hiding :: Keeping the data private, so that only the methods of the class can change them.
```draw 300 150 A class as a capsule: the data inside, the methods round it
Q.p 50 14 200 110
q.p 50 14 200 110
R.w 100 44 100 50
r.k 100 44 100 50
t 150 66 private data
t 150 82 balance
t.p 150 32 public methods
t.p 150 112 deposit()   withdraw()
a.r 4 70 48 70
s.r 4 58 other
s.r 4 90 classes
```
## Access specifiers
Access specifier :: A word that says from where a member can be used: private, protected or public.
| Specifier | Same class | Same package | Subclass in another package | Everywhere |
|---|---|---|---|---|
| **private** | yes | no | no | no |
| default (no word) | yes | yes | no | no |
| **protected** | yes | yes | yes | no |
| **public** | yes | yes | yes | yes |
!! From the strictest to the most open: **private, default, protected, public**.
Mostly the variables are private and the methods are public.
```java
class Account
{
    private double balance;
    public void deposit(double amt)
    {
        if (amt > 0)
            balance = balance + amt;
    }
    public double getBalance()
    {
        return balance;
    }
}
class Bank
{
    public static void main(String args[])
    {
        Account a = new Account();
        a.deposit(500);
        a.deposit(-90);
        System.out.println(a.getBalance());
        // a.balance = 9999;  is an error: balance is private
    }
}
```
```out
500.0
```
Nobody outside can put a wrong value into balance. That is the good of encapsulation.
## Kinds of variables
Local variable :: A variable declared inside a method or a block. It lives only there.
Instance variable :: A variable declared in the class, outside the methods, without static. Each object has its own copy.
Class variable :: A variable declared in the class with the word static. One copy is shared by all objects.
Argument variable :: A variable in the brackets of a method. It takes the value sent in the call.
Scope :: The part of a program in which a variable can be used.
| Variable | Declared | Scope | First value |
|---|---|---|---|
| Local | in a method or block | that block | none: you must give one |
| Argument | in the brackets of a method | that method | comes with the call |
| Instance | in the class | the whole class, through an object | 0, 0.0, false, null |
| Class (static) | in the class, with static | the whole class, shared | 0, 0.0, false, null |
```java
class Pupil
{
    static int count = 0;      // class variable
    String name;               // instance variable
    Pupil(String n)            // n: argument variable
    {
        name = n;
        count++;
    }
    public static void main(String args[])
    {
        Pupil a = new Pupil("Om");       // a: local variable
        Pupil b = new Pupil("Tara");
        System.out.println(a.name + ", " + b.name);
        System.out.println(Pupil.count);
    }
}
```
```out
Om, Tara
2
```
| | Instance variable | Class variable |
|---|---|---|
| Word static | no | yes |
| Copies | one for each object | one for all |
| Used with | the object name | the class name |
A variable declared in the brackets of a for loop lives only inside that loop.
```java
int total = 0;
for (int i = 1; i <= 3; i++)
{
    int sq = i * i;
    total = total + sq;
}
// i and sq do not exist here
System.out.println(total);
```
```out
14
```
%% 1+4+9 == 14
>> When you are shown a class and asked to name the variables, look at three things: where it is declared, whether it has static, and which specifier it has.

Q2: What is an access specifier? Name three.
A: A word that says from where a member can be used: private, protected and public.
Q2: Write one difference between private and protected.
A: A private member can be used only in its own class. A protected one also in the same package and in subclasses.
Q2: How does encapsulation keep data safe?
A: The data are private. They can be read or changed only through the public methods of the class, which can check the values.
Q3: In the class below name the class variable, an instance variable, an argument and a local variable: `class T { static int a; int b; void f(int c) { int d = c; b = d; } }`
A: Class variable a, instance variable b, argument c, local variable d.
Q2: Write two differences between a local and an instance variable.
A: A local variable is declared in a method and lives only there; an instance variable is declared in the class and lives with the object. A local variable has no first value; an instance variable has a default value.
