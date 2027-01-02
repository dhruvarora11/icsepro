# Arrays
> An array keeps many values of one type under one name. In almost every paper there is a program on sorting or searching, and one on a two-dimensional array. Learn the four methods by heart.
## One-dimensional arrays
Array :: A set of values of the same type under one name, in places next to each other in memory. It is a composite data type.
Index (subscript) :: The number of a place in an array. It starts from 0.
```draw 320 96 An array of five numbers with its indexes
r.p 30 24 52 34
r.p 82 24 52 34
r.p 134 24 52 34
r.p 186 24 52 34
r.p 238 24 52 34
t 56 46 15
t 108 46 8
t 160 46 42
t 212 46 23
t 264 46 4
t.g 56 76 a[0]
t.g 108 76 a[1]
t.g 160 76 a[2]
t.g 212 76 a[3]
t.g 264 76 a[4]
```
| To do | Write |
|---|---|
| Declare and make | `int a[] = new int[5];` |
| With values | `int a[] = {15, 8, 42, 23, 4};` |
| Size | `a.length` (no brackets) |
| Third value | `a[2]` |
| Last value | `a[a.length - 1]` |
!! The first index is **0** and the last is **length − 1**. `a[5]` in an array of 5 gives a runtime error.
ArrayIndexOutOfBoundsException :: The runtime error when an index does not exist.
= Memory of an array = number of elements × size of one element | int 4 bytes, double 8, char 2
An array of 20 doubles takes 20 × 8 = 160 bytes.
%% 20*8 == 160
## Sum, biggest, and place
```java
int a[] = {15, 8, 42, 23, 4};
int sum = 0, max = a[0], pos = 0;
for (int i = 0; i < a.length; i++)
{
    sum = sum + a[i];
    if (a[i] > max)
    {
        max = a[i];
        pos = i;
    }
}
System.out.println("Sum " + sum + ", biggest " + max + " at index " + pos);
```
```out
Sum 92, biggest 42 at index 2
```
Start max from **a[0]**, not from 0: all the numbers may be negative.
## Linear search
Linear search :: Looking at the values one by one from the start until the value is found.
```java
import java.util.*;
class Linear
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        int a[] = {15, 8, 42, 23, 4};
        System.out.println("Number to find");
        int n = sc.nextInt();
        int pos = -1;
        for (int i = 0; i < a.length; i++)
        {
            if (a[i] == n)
            {
                pos = i;
                break;
            }
        }
        if (pos == -1)
            System.out.println("Not found");
        else
            System.out.println("Found at index " + pos);
    }
}
```
%% in: 23
```out
Number to find
Found at index 3
```
## Binary search
Binary search :: Looking at the middle value of a **sorted** array, then only in the half where the value can be.
```java
int a[] = {3, 9, 14, 20, 31, 45, 58};
int n = 45, lo = 0, hi = a.length - 1, pos = -1;
while (lo <= hi)
{
    int mid = (lo + hi) / 2;
    if (a[mid] == n)
    {
        pos = mid;
        break;
    }
    else if (n > a[mid])
        lo = mid + 1;
    else
        hi = mid - 1;
}
System.out.println(pos == -1 ? "Not found" : "Found at index " + pos);
```
```out
Found at index 5
```
If the array is in **descending** order, swap the two: `n < a[mid]` then goes to the right half.
| | Linear search | Binary search |
|---|---|---|
| Array | any order | must be sorted |
| How | one by one | half is left out each time |
| Speed | slow for big arrays | fast |
| To count all matches | good | not used |
## Bubble sort
Bubble sort :: Each value is compared with the **next** one, and they are swapped if they are in the wrong order. After each pass the biggest one is at the end.
```java
int a[] = {15, 8, 42, 23, 4};
int n = a.length;
for (int i = 0; i < n - 1; i++)
{
    for (int j = 0; j < n - 1 - i; j++)
    {
        if (a[j] > a[j + 1])          // use < for descending order
        {
            int t = a[j];
            a[j] = a[j + 1];
            a[j + 1] = t;
        }
    }
}
for (int i = 0; i < n; i++)
    System.out.print(a[i] + " ");
```
```out
4 8 15 23 42
```
| After pass | Array |
|---|---|
| start | 15 8 42 23 4 |
| 1 | 8 15 23 4 **42** |
| 2 | 8 15 4 **23 42** |
| 3 | 8 4 **15 23 42** |
| 4 | **4 8 15 23 42** |
## Selection sort
Selection sort :: In each pass the smallest value of the rest is found and put in its right place from the front.
```java
int a[] = {15, 8, 42, 23, 4};
int n = a.length;
for (int i = 0; i < n - 1; i++)
{
    int min = i;
    for (int j = i + 1; j < n; j++)
        if (a[j] < a[min])
            min = j;
    int t = a[i];
    a[i] = a[min];
    a[min] = t;
}
for (int i = 0; i < n; i++)
    System.out.print(a[i] + " ");
```
```out
4 8 15 23 42
```
Bubble sort swaps often. Selection sort swaps only once in each pass.
## Two-dimensional arrays
Two-dimensional array :: An array with rows and columns. `a[i][j]` is the value in row i and column j.
```draw 320 150 A 3 by 3 array with its two diagonals
r 40 24 44 32
r 84 24 44 32
r 128 24 44 32
r 40 56 44 32
r 84 56 44 32
r 128 56 44 32
r 40 88 44 32
r 84 88 44 32
r 128 88 44 32
t.p 62 44 0,0
t 106 44 0,1
t.r 150 44 0,2
t 62 76 1,0
t.p 106 76 1,1
t 150 76 1,2
t.r 62 108 2,0
t 106 108 2,1
t.p 150 108 2,2
s.p 190 50 left diagonal:;i == j
s.r 190 92 right diagonal:;i + j == n − 1
t.g 106 140 row, column
```
`int a[][] = new int[3][3];` makes 3 rows and 3 columns. `a.length` is the number of rows, `a[0].length` the number of columns.
```java
int a[][] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int n = 3, left = 0, right = 0;
for (int i = 0; i < n; i++)
{
    int row = 0, col = 0;
    for (int j = 0; j < n; j++)
    {
        System.out.print(a[i][j] + "\t");
        row = row + a[i][j];
        col = col + a[j][i];
        if (i == j)
            left = left + a[i][j];
        if (i + j == n - 1)
            right = right + a[i][j];
    }
    System.out.println("row " + row + ", column " + col);
}
System.out.println("Left diagonal " + left + ", right diagonal " + right);
```
```out
1	2	3	row 6, column 12
4	5	6	row 15, column 15
7	8	9	row 24, column 18
Left diagonal 15, right diagonal 15
```
%% 1+5+9 == 15; 3+5+7 == 15; 1+4+7 == 12
^ Column i is added with a[j][i]: the two indexes change places.
>> For a sort or a search question, write the name of the method in a comment above the loop. Use exactly the method that is asked: a linear search in place of a binary search loses most marks.

Q2: `int x[] = {4, 9, 1, 7, 6};` Find x.length and `x[1] + x[x[2] + 2]`.
A: 5. And x[1] + x[3] = 9 + 7 = **16**.
%% 9+7 == 16
Q2: Write two differences between linear and binary search.
A: Linear search works on any array; binary search needs a sorted one. Linear search looks at every value in turn; binary search leaves out half each time.
Q2: How many bytes does `char c[] = new char[15];` take?
A: 15 × 2 = **30 bytes**
%% 15*2 == 30
Q2: The array {6, 2, 9, 4} is sorted by bubble sort in ascending order. Write it after the first pass.
A: 2, 6, 4, 9
Q2: Write the statement to declare a 2-D array of doubles with 4 rows and 5 columns. What is the index of the last element?
A: `double d[][] = new double[4][5];` and the last is `d[3][4]`.
Q5: Write a program that stores 10 numbers in an array and prints the even ones and how many there are.
A: With ten numbers typed in:
```java
import java.util.*;
class Evens
{
    public static void main(String args[])
    {
        Scanner sc = new Scanner(System.in);
        int a[] = new int[10];
        int c = 0;
        System.out.println("Enter 10 numbers");
        for (int i = 0; i < 10; i++)
            a[i] = sc.nextInt();
        for (int i = 0; i < 10; i++)
        {
            if (a[i] % 2 == 0)
            {
                System.out.print(a[i] + " ");
                c++;
            }
        }
        System.out.println();
        System.out.println("Count = " + c);
    }
}
```
%% in: 3 8 12 5 7 20 1 9 6 11
```out
Enter 10 numbers
8 12 20 6
Count = 4
```
