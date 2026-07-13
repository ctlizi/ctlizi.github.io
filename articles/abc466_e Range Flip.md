# 题解：Range Flip

题目链接：[E - Range Flip](https://atcoder.jp/contests/abc466/tasks/abc466_e)

## 题意

给定两个 $n$ 项的数组 $A_1, A_2, A_3, ..., A_n$ 和 $B_1, B_2, B_3, ..., B_n$，需要最大化 $A$ 数组的和。

可以进行至多 $k$ 轮的操作，每一轮的操作规则如下：

- 选取一个区间 $[l, r]$，满足 $1 \le l \le r \le n$。
- 分别交换 $A_l, A_{l+1}, A_{l+2}, ..., A_r$ 与 $B_l, B_{l+1}, B_{l+2}, ..., B_r$ 的值。

#### 输入格式

第 $1$ 行，输入两个整数 $n$ 和 $k$。

接下来 $n$ 行，每行输入两个整数 $A_i$ 和 $B_i$。

#### 输出格式

输出一个整数，即 $A$ 数组和的最大值。

#### 数据范围

- $1 \le N \le 2 \times 10^5$
- $1 \le K \le 10$
- $1 \le A_i, B_i \le 10^9$

## 分析

如果选择交换的两个区间中存在重叠部分，那么这两个区间的重叠部分相当于没交换，即只交换了没有重叠的部分。

所以，我们可以只选择没有重叠的 $k$ 个区间进行操作。

此时，每个元素只有交换和不交换两种状态。

初始，我们有 $\sum_{i=1}^n A_i$ 的价值。

对于第 $i$ 个元素，如果交换了，将带来 $B_i - A_i$ 的收益。

我们计算每个元素的收益，记 $dif_i$ 为第 $i$ 个元素的收益，即 $dif_i = B_i - A_i$。

此时，题目变成了：在 $dif$ 数组中，选取不重叠的 $k$ 的区间，使得这 $k$ 个区间的和最大。

很容易联想到 **最大子段和** 的 dp。

类比设计如下状态：

- $dp[i][k][0]$ 表示在 $dif$ 前 $i$ 个元素中，选取**恰好** $k$ 个区间，最后一个区间不一定以 $dif_i$ 结尾的 $k$ 个区间和的最大值。
- $dp[i][k][1]$ 表示在 $dif$ 前 $i$ 个元素中，选取**恰好** $k$ 个区间，最后一个区间必须以 $dif_i$ 结尾的 $k$ 个区间和的最大值。

转移方程如下：
$$
dp[i][j][1] = max(dp[i - 1][j][1], dp[i - 1][j - 1][0]) + dif[i]
$$
$$
dp[i][j][0] = max(dp[i][j][1], dp[i - 1][j][0])
$$
最后的答案就是 $\sum_{i=1}^n A_i + \max_{i=1}^k dp[n][i][0]$。
## 代码复杂度

时间复杂度：$O(N \times K)$。

空间复杂度：$O(N \times K)$。

$N$ 最大 $2 \times 10^5$，$K$ 最大 $10$。因此可以轻松通过本题。

## 实现细节

- 注意数据范围，需要开 `long long` 。
- 推 $dp[i][j][0]$ 和 $dp[i][j][1]$ 时，如果 $j > i$ 直接设成极小值。因为最终需要的答案用不到 $j > i$ 的情况，并且在转移过程中，$dp[i][j][0]$ 和 $dp[i][j][1]$ 只有在 $i = j$ 时，才会用到 $j > i$ 的情况，但是在 $i = j$ 时，区间选取方案只有每个点都当作一个区间选取这一种，正好对应转移方程的 $dp[i - 1][j - 1][0]$ 和 $dp[i][j][1]$，因此，将 $j > i$ 时的情况覆盖成极小值就行了。

## 代码

```c++
#include <cstdio>
#define max(x, y) ((x) > (y) ? (x) : (y))
#define isd(k) (48 <= (k) && (k) <= 57)
#define getc getchar
#define putc putchar

inline int read() {
	bool f = false; int x = 0; char k = getc();
	for (; !isd(k); k = getc()) if (k == '-') f = true;
	for (; isd(k); k = getc()) x = x * 10 + (k ^ 48);
	return f ? -x : x;
}

char pt[32], len;
inline void write(long long x) {
	if (x < 0) { x = -x; putc('-'); }
	if (x < 10) { putc(x + '0'); return; }
	for (len = -1; x; x /= 10) pt[++len] = x % 10;
	for (; len >= 0; len--) putc(pt[len] ^ 48);
}

inline void write(long long x, char c) { write(x); putc(c); }

const int N = 2e5 + 1;
const int K = 11;
const int INF = 1e9;

int n, k, dif[N];
long long ans, sum, dp[N][K][2];

int main() {
	n = read(), k = read();
	for (int i = 1; i <= n; i++) {
		int a = read(), b = read();
		sum += a; dif[i] = b - a;
	} for (int i = 1; i <= n; i++) for (int j = 1; j <= k; j++) {
		if (j > i) { dp[i][j][0] = dp[i][j][1] = -INF; break; }
		dp[i][j][1] = max(dp[i - 1][j][1], dp[i - 1][j - 1][0]) + dif[i];
		dp[i][j][0] = max(dp[i][j][1], dp[i - 1][j][0]);
		if (i == n) ans = max(ans, dp[n][j][0]);
	}
	write(ans + sum);
	return 0;
}
```

AC 记录：[Submission #77448865 - AtCoder Beginner Contest 466](https://atcoder.jp/contests/abc466/submissions/77448865)。
