# 题意简述

给定两个正整数 $a, b$，需确定一个非负整数 $x < \min(a, b)$，令 $A = \operatorname{lcm}(a-x,b-x), B = \operatorname{lcm}(a+x,b+x)$，使得 $A \times B$ 最小。

求这个最小值。

题目链接：[U761196 chord plus - 洛谷](https://www.luogu.com.cn/problem/U761196)

# 分析

## STEP 1 采石子

可以先钦定 $a \le b$，得 $\min(a, b) = a, x < a$。

然后拆一下式子：
$$
\operatorname{lcm}(a-x,b-x) \times \operatorname{lcm}(a+x,b+x) = \frac{(a-x)(b-x)(a+x)(b+x)}{\gcd(a-x,b-x)\gcd(a+x,b+x)}
$$

## STEP 2 分子

单独拆一下分子：
$$
(a-x)(b-x)(a+x)(b+x)=(a^2-x^2)(b^2-x^2)=x^4-(a^2+b^2)x^2+a^2b^2
$$
可以看作一个关于 $x^2$ 的开口朝上的抛物线，在对称轴处取得最小值，即：
$$
x^2=\frac{a^2+b^2}{2} \implies x=\sqrt{\frac{a^2+b^2}{2}}
$$
由于 $a \le b$：
$$
x=\sqrt{\frac{a^2+b^2}{2}} \ge \sqrt{\frac{a^2+a^2}{2}}=a
$$
因此，对称轴在 $x = a$ 右侧，$x$ 在 $\left[ 0, a \right)$ 上单调递减。

## STEP 3 分母

接着对分母两个 gcd 辗转相减
$$
\gcd(a-x,b-x)\gcd(a+x,b+x)=\gcd(a-x,b-a)\gcd(a+x,b-a)
$$
可以记 $D = b - a$，然后可以考虑枚举 $d_1,d_2 \mid D$ 分别作为这两个 gcd 的候选值，这样分母的值就固定了，我们只需要最小化分子就行了。

因此，有：
$$
\begin{aligned}
\left\{
\begin{aligned}
a-x &\equiv 0 \pmod{d_1} \\
a+x &\equiv 0 \pmod{d_2} \\
\end{aligned}
\right.
\implies
\left\{
\begin{aligned}
x &\equiv a \pmod{d_1} \\
x &\equiv -a \pmod{d_2} \\
\end{aligned}
\right.

\end{aligned}
$$
可以使用 **中国剩余定理** 解出这个同余方程组的通解。

当然，这个方程组不一定有解，无解直接跳过即可。

**注意：当 $D = 0$ 时，上述方法无效，需要特判。**

此时，我们的分母可以看作 $\gcd(a-x,a-x)\gcd(a+x,b+x)$ 恒为 $(a-x)(a+x)=a^2-x^2$。

可以与分子约分，约分完后的式子为 $b^2-x^2$，我们让 $x = a - 1 = b - 1$ 即可取得最小值 $b^2 - (b - 1)^2 = 2b-1$。

## STEP 4 中国剩余定理

主要讲解中国剩余定理的推导，已经学过的可以跳过。

先来看一个同余方程组：
$$
\begin{aligned}
\left\{
\begin{aligned}
x &\equiv a_1 \pmod{m_1} \\
x &\equiv a_2 \pmod{m_2} \\
\end{aligned}
\right.
\end{aligned}
$$
我们需要对其进行求解。

可以考虑拆一下同余式：
$$
\begin{aligned}
\left\{
\begin{aligned}
x &= k_1m_1+a_1 \\
x &= k_2m_2+a_2 \\
\end{aligned}
\right.
\end{aligned}
\implies
k_1m_1+a_1 = k_2m_2+a_2
\implies k_1m_1-k_2m_2=a_2-a_1
$$
其中，$k_1, k_2$ 为整数，且只有 $k_1, k_2$ 未知，可以看作是关于这两个未知数的 **二元一次不定方程**，可以使用 **扩展欧几里得算法** 求出一组特解 $k_1^*, k_2^*$。

实际上这个方程也不一定有解，其有解的充要条件为 $\gcd(m_1,m_2) \mid a_2 - a_1$。

于是就可以得到这个方程的通解了：
$$
\begin{aligned}
\left\{
\begin{aligned}
k_1 &= k_1^*+\frac{tm_2}{\gcd(m_1,m_2)} \\
k_2 &= k_2^*+\frac{tm_1}{\gcd(m_1,m_2)} \\
\end{aligned}
\right.
\end{aligned}
$$
其中，$t$ 为整数，将 $k_1$ 的通解代回第一个同余方程：
$$
x=k_1^*m_1+\frac{tm_1m_2}{gcd(m_1,m_2)}+a_1=k_1^*m_1+a_1+t\operatorname{lcm}(m1, m2)
$$
也就是说：
$$
x \equiv k_1^*m_1+a_1 \pmod {\operatorname{lcm}(m1, m2)}
$$
至此，两个同余方程合并成了一条同余方程。

对于 $n$ 条形如此类的同余方程：
$$
\begin{aligned}
\left\{
\begin{aligned}
x &\equiv a_1 \pmod{m_1} \\
x &\equiv a_2 \pmod{m_2} \\
&... \\
x &\equiv a_n \pmod{m_n}
\end{aligned}
\right.
\end{aligned}
$$
我们每次选出前两条进行合并，合并 $n - 1$ 轮，方程组就合并为了一条同余方程。

## STEP 5 计算答案

得到通解 $x \equiv r \pmod {m}$ 即 $x = r + km\left(k \in Z\right)$ 后，由于分子在 $x \in \left[0, a\right)$ 单调递减，所以可以贪心地让 $x$ 尽量大：
$$
x = r + km \le a - 1 \implies k \le \lfloor \frac{a-1-r}{m} \rfloor \implies x_{max}=r+ \lfloor \frac{a-r-1}{m} \rfloor \times m
$$
此时的答案就是 $\operatorname{lcm}(a-x_{max},b-x_{max})\operatorname{lcm}(a+x_{max},b+x_{max})$ 了喵。

## 时间复杂度

共有 $T$ 组数据，获取因子复杂度为 $O(\sqrt{D})$，枚举因子复杂度 $O(\tau(D)^2)$，解同余方程组复杂度 $O(\log D)$，总复杂度 $O(T \times (\sqrt{D}+\tau(D)^2\log D))$。

根据题面的数据规模：$D \le 10^8$。

根据题面的公式：$1$ 到 $10^8$ 中所有数的平均因数个数约为 $\ln 10^8 \approx 19$。

代入计算：$10^4 \times (10^4 + 19^2 \times 27) = 1.9747 \times 10^8$。

数据随机生成，因此可以通过。

# 细节 & 疑惑

## 一、向下取整实现细节

注意到，$a-r-1$ 可能为负数，此时直接利用 C++ 整型截断可能会导致向上取整，例如：`(-5)/2=-2` 而向下取整的结果应该为 `-3`。

因此，我们可以设计一个向下取整函数。

```c++
inline int floordiv(int p, int q) {
    if (p >= 0 || p % q == 0) return p / q;
    return p / q - 1;
}
```

## 二、为什么让 $d_1\mid\left(a-x\right), d_2\mid\left(a+x\right)$ 就够了？

假设有一个 $x_0$ 满足 $d_1\mid\left(a-x_0\right), d_2\mid\left(a+x_0\right)$，且 $\gcd(a-x_0, D)$ 不为 $d_1$，或 $\gcd(a+x_0, D)$ 不为 $d_2$。

1. 当 $x_0$ 为 $x_{max}$ 时，代码中直接将 $x_0$ 代入需要最小化的原式，因此不会错过更优解。
2. 当 $x_0$ 不为 $x_{max}$ 时，由于 $\gcd(a-x_0, D)\mid D, \gcd(a+x_0, D)\mid D$，所以还会遍历到新的 $d_1, d_2$ 使得 $\gcd(a-x_0, D) = d_1, \gcd(a+x_0, D) = d_2$，也不会遗漏更优解。

# 代码

```c++
#include <cstdio>
#include <cmath>
#define getc getchar
#define putc putchar
#define isd(k) ('0' <= k && k <= '9')
#define int __int128

inline int read() {
    int x = 0; char k = getc(); bool f = 0;
    for (; !isd(k); k = getc()) if (k == '-') f = 1;
    for (; isd(k); k = getc()) x = x * 10 + (k ^ 48);
    return f ? -x : x;
}

inline void write(int x) {
    if (x < 0) { putc('-'); x = -x; }
    if (0 <= x && x <= 9) { putc(x + '0'); }
    else { write(x / 10); putc(x % 10 + '0'); }
}

inline void writel(int x) { write(x); putc('\n'); }

inline void swap(int &x, int &y) { int temp = x; x = y, y = temp; }
inline int min(int x, int y) { return x < y ? x : y; }
inline int gcd(int x, int y) { while (y) { int temp = x; x = y, y = temp % y; } return x; }
inline int lcm(int x, int y) { return x * y / gcd(x, y); }
inline int floordiv(int p, int q) {
    if (p >= 0 || p % q == 0) return p / q;
    return p / q - 1;
}

const int N = 1e4 + 1;

int T, a, b, D, cntt, tau[N];
int x, y, xp, yp, g;

void exgcd(int a, int b) {
    if (!b) g = a, x = 1, y = 0;
    else {
        exgcd(b, a % b);
        xp = x, yp = y, x = yp, y = xp - a / b * yp;
    }
}

signed main() {
    T = read();
    while (T--) {
        a = read(), b = read(), cntt = 0;
        if (a > b) swap(a, b); D = b - a;
        if (D == 0) writel(2 * a - 1);
        else {
            int ans = lcm(a, b) * lcm(a, b);
            for (int i = 1; i * i <= D; i++) {
                if (D % i) continue;
                tau[++cntt] = i; if (i * i != D) tau[++cntt] = D / i;
            } for (int i = 1; i <= cntt; i++) for (int j = 1; j <= cntt; j++) {
                int d1 = tau[i], d2 = tau[j];
                exgcd(d1, d2); if ((2 * a) % g) continue; x *= -(2 * a) / g;
                int l = (d1 * d2 / g), r = d1 * x + a;
                int k = floordiv(a - 1 - r, l), cur = r + k * l;
                ans = min(ans, lcm(a + cur, b + cur) * lcm(a - cur, b - cur));
            } writel(ans);
        }
    } return 0;
}

```

