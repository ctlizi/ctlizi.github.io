# 树上启发式合并 dsu on tree

本人最喜爱的算法之一。

<<<<<<< HEAD
广告位：[我的博客](https://ctlizi.github.io/article.html?id=4)

=======
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5
## 启发式算法

所谓启发式，就是按照人的直觉去安排代码的执行顺序。

启发式搜索 A* 算法：优先从已推导状态中拿出离目标状态距离最近的状态推导其他状态。

## 树上启发式合并

如果我们需要在一棵树的所有子树上分别收集信息，收集的信息用于计算每一个子树的答案，计算完后的信息可以不保留。记当前正在收集信息的子树的根为 $s$，其儿子节点分别为 $v_1, v_2, ..., v_k$。

你想到了什么？

**树形dp！**

的确，在只需要收集简单信息时，树形dp是很好的方法。我们对每个节点维护一份信息，表示以该节点为根的子树的信息，然后考虑如何转移。

对于子树 $s$，依次遍历各个儿子 $v_i$，递归计算出子树 $v_i$ 的信息，考虑转移到当前节点。

但是，当我们收集维护的信息较为复杂时，如：收集每棵子树上共有多少种颜色（~~树上莫队爽~~），这时，树形dp就会难以转移或空间开销过大。

我们考虑将收集的信息放到全局，表示当前正在收集的子树的信息，避免了空间开销过大。

然后我们再类比树形dp，设计这样一个算法：对于子树 $s$，依次遍历各个儿子 $v_i$（**目的：计算子树 $v_i$ 答案**），递归计算出子树 $v_i$ 的信息与全局上子树 $v_i$ 的答案，然后删除该信息，避免影响子树 $v_{i+1}$ 的计算。遍历完之后，就要收集子树 $s$ 的信息了，再遍历一遍整棵子树 ，收集每个点的信息，计算子树 $s$ 的答案，这样就不用考虑信息的推导了。

这是一种很暴力的想法，时间复杂度显然不够优，如果收集单点信息需要 $O(1)$，整体也需要 $O(n^2)$。

一点小思考：**收集完子树 $v_k$ 的信息后，信息是否需要删去？**

**那当然是不需要删去的喵！**

子树 $v_k$ 的信息也是构成子树 $s$ 信息的一部分，因此，收集完后不需要删去。

这样，我们就可以在重新收集删去的信息时，少收集子树 $v_k$ 的信息。

然后就不难想出如下的启发式策略：让子树 $v_k$ 的大小最大，即让 $s$  的重儿子最后一个被遍历。

按照这样优化，如果收集单点信息需要 $O(1)$，那么整体时间复杂度就是 $O(n \times logn)$，原因待会解释。

## 代码框架

根据上述讲解，我们可以写出如下的代码框架

```c++
void dsu(int u, bool keep) {
    /*
    int u: 当前子树的根
    bool keep: 是否保留当前子树的信息
    */
    for (v : u的儿子) if (v != son[u]) dsu(v, 0); // son[u] 表示u的重儿子
    if (son[u]) dsu(son[u], 1) // 最后遍历重儿子，保留信息。
    收集u的信息。
    for (v : u的儿子) if (v != son[u]) effect(v); // effect(v) 用于重新收集以子树v的信息。
	计算当前子树下的答案。
    if (!keep) cancel(u) // cancel(u) 表示删去当前子树的信息。
}
```

## 时间复杂度

不妨分开来看。

1. 遍历所有轻儿子和重儿子，本质上是遍历了整棵树一次，复杂度为 $O(n)$。

2. 对于重新收集信息，如果点 $x$ 的信息被重新收集了，只能是因为它的祖先 $y$（$y$ 可以等于 $x$）还不够强，没能成为 $y$ 的父亲 $z$ 的重儿子，所以子树 $z$ 会在重新收集信息时遍历到点 $x$，之后，只有当子树 $z$ 被重新收集时点 $x$ 才会被再次收集，相当于 $x$ 在被子树 $z$ 重新收集后，$x$ 所在子树变为子树 $z$，体积至少增加到了原来的两倍，也就是说：**一个点被重新收集，所在子树体积翻倍**。因此，记一个点最多会被重新收集 $k$ 次，显然满足 $2^k \le n$，因此，每个点最多被重新收集 $logn$ 次，一共有 $n$ 个节点，所以这部分的复杂度是 $O(n \times logn)$ 的。

3. 对于删除信息，这部分跟重新收集信息是一样的，因为只有轻儿子才需要删除，因此复杂度是 $O(n \times logn)$ 的。

综上，树上启发式合并的时间复杂度为 $O(n \times logn)$。

## 例题

### [蓝桥杯 2023 省 A\] 颜色平衡树

<<<<<<< HEAD
洛谷：https://www.luogu.com.cn/problem/P9233
=======
洛谷：https://www.luogu.com.cn/problem/P9233。
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5

考虑维护如下信息：

1. 当前子树 $u$ 下颜色 $i$ 的出现次数，记作 $cnt[i]$。

2. 当前子树 $u$ 下出现次数为 $i$ 的不同颜色数量，记作 $cntnum[i]$。

当前子树 $u$ 是否为颜色平衡树的条件就是 $cnt[col[u]] * cntnum[cnt[col[u]]] == siz[u]$，其中 $siz[u]$ 表示子树 $u$ 的大小。

收集单点 $x$ 信息时：$cntnum[cnt[col[x]]]--; cnt[col[x]]++; cntnum[cnt[col[x]]]++;$

```c++
#include <cstdio>
#define isd(k) (48 <= (k) && (k) <= 57)
#define getc getchar_unlocked
#define putc putchar_unlocked

inline int read() {
	bool f = false; int x = 0; char k = getc();
	for (; !isd(k); k = getc()) if (k == '-') f = true;
	for (; isd(k); k = getc()) x = x * 10 + (k ^ 48);
	return f ? -x : x;
}

char pt[32], len;
inline void write(int x) {
	if (x < 0) { x = -x; putc('-'); }
	if (x < 10) { putc(x + '0'); return; }
	for (len = -1; x; x /= 10) pt[++len] = x % 10;
	for (; len >= 0; len--) putc(pt[len] ^ 48);
}

inline void write(int x, char c) { write(x); putc(c); }

const int N = 2e5 + 1;

int n, rt, ans, col[N];
int head[N], nxt[N], to[N], tot;
int siz[N], son[N];
int cnt[N], cntnum[N];

void effect(int u) {
	cntnum[cnt[col[u]]]--; cnt[col[u]]++; cntnum[cnt[col[u]]]++;
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; effect(v); }
}

void cancel(int u) {
	cntnum[cnt[col[u]]] = 0, cnt[col[u]] = 0;
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; cancel(v); }
}

void dfs1(int u) {
	siz[u] = 1;
	for (int e = head[u], v; e; e = nxt[e]) {
		v = to[e]; dfs1(v);
		siz[u] += siz[v];
		if (siz[son[u]] < siz[v]) son[u] = v;
	}
}

void dfs2(int u, bool keep) {
	for (int e = head[u], v; e; e = nxt[e]) {
		v = to[e]; if (v == son[u]) continue;
		dfs2(v, 0);
	} if (son[u]) dfs2(son[u], 1);
	cntnum[cnt[col[u]]]--; cnt[col[u]]++; cntnum[cnt[col[u]]]++;
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != son[u]) effect(v); }
	ans += (cnt[col[u]] * cntnum[cnt[col[u]]] == siz[u]);
	if (!keep) cancel(u);
}

inline void add_edge(int u, int v) { nxt[++tot] = head[u], to[tot] = v, head[u] = tot; }

int main() {
	n = read();
	for (int i = 1; i <= n; i++) {
		col[i] = read(); int p = read();
		if (p) add_edge(p, i);
		else rt = i;
	} dfs1(rt); dfs2(rt, 1);
	write(ans);
	return 0;
}
```

### [USACO17JAN] Promotion Counting P

<<<<<<< HEAD
洛谷：https://www.luogu.com.cn/problem/P3605
=======
洛谷：https://www.luogu.com.cn/problem/P3605。
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5

考虑维护当前子树下每个节点的点权的排名 $i$ 的出现的次数，记作 $bit[i]$。

当前子树 $u$ 对于全局答案的贡献就是 $\sum_{i=val[u]+1}^{i \le s} bit[i]$，其中，$val[u]$ 表示 $u$ 点权的排名，$s$ 表示不同点权的个数。

对于单点的收集，直接修改 $bit$ 就行了。

可以使用树状数组维护单点修改，后缀查询。

一点小优化，注意到求和从 $val[u] + 1$ 开始，与 $val[u]$ 无关，因此，如果 $keep == 0$，无需收集点 $u$ 的信息。

```c++
#include <cstdio>
#include <algorithm>
#define lb(x) (x & (-x))
#define isd(k) (48 <= (k) && (k) <= 57)
#define getc getchar_unlocked
#define putc putchar_unlocked

inline int read() {
	bool f = false; int x = 0; char k = getc();
	for (; !isd(k); k = getc()) if (k == '-') f = true;
	for (; isd(k); k = getc()) x = x * 10 + (k ^ 48);
	return f ? -x : x;
}

char pt[32], len;
inline void write(int x) {
	if (x < 0) { x = -x; putc('-'); }
	if (x < 10) { putc(x + '0'); return; }
	for (len = -1; x; x /= 10) pt[++len] = x % 10;
	for (; len >= 0; len--) putc(pt[len] ^ 48);
}

inline void write(int x, char c) { write(x); putc(c); }

const int N = 1e5 + 1;

int n, s, ans[N], val[N], sted[N];
int head[N], nxt[N], to[N], tot;
int siz[N], son[N];
int bit[N];

inline void add(int x, int k) { for (; x; x -= lb(x)) bit[x] += k; }
inline int query(int x) { int res = 0; for (; x <= s; x += lb(x)) res += bit[x]; return res; }

inline void add_edge(int u, int v) { nxt[++tot] = head[u], to[tot] = v, head[u] = tot; }

void dfs(int u) {
	siz[u] = 1;
	for (int e = head[u], v; e; e = nxt[e]) {
		v = to[e]; dfs(v); siz[u] += siz[v];
		if (siz[son[u]] < siz[v]) son[u] = v;
	}
}

void effect(int u, int k) {
	add(val[u], k);
	for (int e = head[u]; e; e = nxt[e]) effect(to[e], k);
}

void dsu(int u, bool keep) {
	for (int e = head[u]; e; e = nxt[e]) if (to[e] != son[u]) dsu(to[e], 0);
	if (son[u]) dsu(son[u], 1);
	for (int e = head[u]; e; e = nxt[e]) if (to[e] != son[u]) effect(to[e], 1);
	ans[u] = query(val[u] + 1);
	if (!keep) for (int e = head[u]; e; e = nxt[e]) effect(to[e], -1);
	else if (u != 1) add(val[u], 1);
}

int main() {
	n = read();
	for (int i = 1; i <= n; i++) val[i] = read(), sted[i] = val[i];
	std::sort(sted + 1, sted + n + 1);
	s = std::unique(sted + 1, sted + n + 1) - sted - 1;
	for (int i = 1; i <= n; i++) val[i] = std::lower_bound(sted + 1, sted + s + 1, val[i]) - sted;
	for (int i = 2; i <= n; i++) { int p = read(); add_edge(p, i); }
	dfs(1); dsu(1, 1);
	for (int i = 1; i <= n; i++) write(ans[i], '\n');
	return 0;
}
```

### [湖南集训] 更为厉害

<<<<<<< HEAD
洛谷：https://www.luogu.com.cn/problem/P3899
=======
洛谷：https://www.luogu.com.cn/problem/P3899。
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5

考虑离线处理，用邻接表储存节点上的任务。

对于第 $i$ 条询问 $(p, k)$ 在点 $p$ 上添加一个任务 $(k, i)$。

考虑维护当前子树下深度为 $i$ 的点除自身外的子树大小的累加和 $bit[i]$。

依次取出当前子树 $u$ 上挂的任务 $(k,i)$。接下来考虑两种情况

1. $b$ 为 $a$ 祖先时，答案为 $min(dep[u] - 1, k) \times (siz[u] - 1)$。

2. $a$ 为 $b$ 祖先时，答案为 $\sum_{j=dep[u]+1}^{j \le max(dep[u] + k, mx)} bit[i]$。其中，$mx$ 为整棵树的最大深度。

以上两种情况之和就是任务 $i$ 的答案了。

对于单点的收集，直接修改 $bit$ 就行了。

可以使用树状数组维护单点修改，区间和查询。

```c++
#include <cstdio>
#define lb(x) (x & (-x))
#define isd(k) (48 <= (k) && (k) <= 57)
#define getc getchar
#define putc putchar
#define ll long long

inline int read() {
	bool f = false; int x = 0; char k = getc();
	for (; !isd(k); k = getc()) if (k == '-') f = true;
	for (; isd(k); k = getc()) x = x * 10 + (k ^ 48);
	return f ? -x : x;
}

char pt[32], len;
inline void write(ll x) {
	if (x < 0) { x = -x; putc('-'); }
	if (x < 10) { putc(x + '0'); return; }
	for (len = -1; x; x /= 10) pt[++len] = x % 10;
	for (; len >= 0; len--) putc(pt[len] ^ 48);
}

inline void write(ll x, char c) { write(x); putc(c); }

inline int min(int x, int y) { return x < y ? x : y; }
inline int max(int x, int y) { return x > y ? x : y; }

const int N = 3e5 + 1;
const int Q = 3e5 + 1;

int n, q, mx;
int head[N], nxt[N << 1], to[N << 1], tot;
int head2[N], nxt2[Q], to2[Q], id[Q], tot2;
int siz[N], dep[N], fa[N], son[N];
ll bit[N], ans[Q];

inline void add(int x, int k) { for (; x <= mx; x += lb(x)) bit[x] += k; }
inline ll query(int x) { ll res = 0; for (; x; x -= lb(x)) res += bit[x]; return res; }
inline ll query(int x, int y) { return x <= y ? query(y) - query(x - 1) : 0; }

inline void add_edge(int u, int v) { nxt[++tot] = head[u], to[tot] = v, head[u] = tot; }
inline void add_task(int u, int v, int i) { nxt2[++tot2] = head2[u], to2[tot2] = v, id[tot2] = i, head2[u] = tot2; }

void dfs(int u, int p) {
	siz[u] = 1, dep[u] = dep[p] + 1, fa[u] = p, mx = max(mx, dep[u]);
	for (int e = head[u], v; e; e = nxt[e]) {
		v = to[e]; if (v == p) continue;
		dfs(v, u); siz[u] += siz[v];
		if (siz[son[u]] < siz[v]) son[u] = v;
	}
}

void effect(int u, int d) {
	add(dep[u], d * (siz[u] - 1));
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != fa[u]) effect(v, d); }
}

void dsu(int u, bool keep) {
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != fa[u] && v != son[u]) dsu(v, 0); }
	if (son[u]) dsu(son[u], 1);
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != fa[u] && v != son[u]) effect(v, 1); }
	for (int e = head2[u], k, t; e; e = nxt2[e]) k = to2[e], t = id[e], ans[t] += query(dep[u] + 1, min(mx, dep[u] + k)) + 1LL * min(dep[u] - 1, k) * (siz[u] - 1);
	if (!keep) for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != fa[u]) effect(v, -1); }
	else if (fa[u]) add(dep[u], siz[u] - 1);
}

int main() {
	n = read(), q = read();
	for (int i = 1; i < n; i++) {
		int u = read(), v = read();
		add_edge(u, v); add_edge(v, u);
	} for (int i = 1; i <= q; i++) {
		int x = read(), k = read();
		add_task(x, k, i);
	} dfs(1, 0); dsu(1, 1);
	for (int i = 1; i <= q; i++) write(ans[i], '\n');
	return 0;
}
```

## 思考题

### [APIO2012] 派遣

<<<<<<< HEAD
洛谷：https://www.luogu.com.cn/problem/P1552

ybcoj：https://oj.ybccode.com/question/detail/Y11338
=======
洛谷：https://www.luogu.com.cn/problem/P1552。

ybcoj：https://oj.ybccode.com/question/detail/Y11338。
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5

考虑以结点 $u$ 为管理者，则选择的忍者要在子树 $u$ 下。

考虑贪心，在管理者确定的前提下，要使满意度尽量大，则要在保证支付的薪水不超过 $M$ 的情况下，选取尽量多的节点作为忍者。

所以考虑使用树状数组维护子树 $u$ 下每个结点薪水 $i$ 出现的次数及薪水总和（实际上就是出现次数 * 薪水，为了方便到时候前缀查询）$count[i]$ 和 $sum[i]$。

注意到薪水会很大，考虑离散化。

对于以结点 $u$ 为管理者时的答案，考虑二分，二分出最大的 $i$，满足 $\sum_{j=1}^{j \le i} sum[j] \le M$。

然后还可以再试着加入 $k$ 份的 $sted[i + 1]$，$i + 1$ 是离散化后的薪水，需要变回原来离散化前的薪水 $sted[i+1]$。

记 $s =\sum_{j=1}^{j \le i} sum[j]$，$k$ 要满足：$k \le count[i + 1]$  和 $s + k \times sted[i+1] \le M$。

解得 $k = min(\lfloor \frac{M-s}{val[i+1]} \rfloor, count[i+1])$。

最后以结点 $u$ 为管理者时的答案就是 $val2[u] \times (\sum_{j=1}^{j \le i} count[j] + k)$ 了，其中 $val2[u]$ 表示 $u$ 的管理能力。

跑每个结点都作为管理员时的情况，答案取最大值，就是最终的答案。

可以使用树上启发式合并实现这个过程。

复杂度：$O(n \times log^3n)$，常数很小，可以通过。洛谷跑了558ms。

```c++
#include <cstdio>
#include <algorithm>
#define lb(x) ((x) & (-x))
#define isd(k) (48 <= (k) && (k) <= 57)
#define getc getchar
#define putc putchar
#define ll long long

inline int read() {
	bool f = false; int x = 0; char k = getc();
	for (; !isd(k); k = getc()) if (k == '-') f = true;
	for (; isd(k); k = getc()) x = x * 10 + (k ^ 48);
	return f ? -x : x;
}

char pt[32], len;
inline void write(ll x) {
	if (x < 0) { x = -x; putc('-'); }
	if (x < 10) { putc(x + '0'); return; }
	for (len = -1; x; x /= 10) pt[++len] = x % 10;
	for (; len >= 0; len--) putc(pt[len] ^ 48);
}

inline void write(ll x, char c) { write(x); putc(c); }

inline ll max(ll x, ll y) { return x > y ? x : y; }
inline ll min(ll x, ll y) { return x < y ? x : y; }

const int N = 1e5 + 1;

int n, m, t, rt, val1[N], val2[N], sted[N];
int head[N], nxt[N], to[N], tot;
int siz[N], son[N], dfn[N], seg[N], L[N], R[N], cntd;
ll ans;

struct BIT {
	int sz[N], count[N]; ll sum[N];
	inline void add(int x, int s, int k) { count[x] += s; for (; x <= t; x += lb(x)) { sz[x] += s, sum[x] += k; } }
	inline ll query1(int x) { ll res = 0; for (; x; x -= lb(x)) res += sum[x]; return res; }
	inline int query2(int x) { int res = 0; for (; x; x -= lb(x)) res += sz[x]; return res; }
	inline int query() {
		int l = 0, r = t, s = 0, mid, res; ll sum;
		while (l <= r) {
			mid = (l + r) >> 1; ll q = query1(mid);
			if (q <= m) { sum = q, res = mid, l = mid + 1; }
			else r = mid - 1;
		} if (res < t) s = min((m - sum) / (sted[res + 1]), count[res + 1]);
		return query2(res) + s;
	}
} bit;

inline void add_edge(int u, int v) { nxt[++tot] = head[u], to[tot] = v, head[u] = tot; }

void dfs(int u) {
	siz[u] = 1;
	for (int e = head[u], v; e; e = nxt[e]) {
		v = to[e]; dfs(v); siz[u] += siz[v];
		if (siz[son[u]] < siz[v]) son[u] = v;
	}
}

void dfs2(int u) {
	dfn[u] = ++cntd, seg[cntd] = u; 
	L[u] = dfn[u] + siz[son[u]] + 1, R[u] = dfn[u] + siz[u] - 1;
	if (son[u]) dfs2(son[u]);
 	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != son[u]) dfs2(v); }
}

void dsu(int u, bool keep) {
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != son[u]) dsu(v, 0); }
	if (son[u]) dsu(son[u], 1); bit.add(val1[u], 1, sted[val1[u]]);
	for (int i = L[u]; i <= R[u]; i++) bit.add(val1[seg[i]], 1, sted[val1[seg[i]]]);
	ans = max(ans, 1LL * bit.query() * val2[u]); 
	if (!keep) for (int i = dfn[u]; i < dfn[u] + siz[u]; i++) bit.add(val1[seg[i]], -1, -sted[val1[seg[i]]]);
}

int main() {
	n = read(), m = read();
	for (int i = 1; i <= n; i++) {
		int p = read(); val1[i] = sted[i] = read(), val2[i] = read();
		if (p) add_edge(p, i); else rt = i;
	} std::sort(sted + 1, sted + n + 1); 
	t = std::unique(sted + 1, sted + n + 1) - sted - 1;
	for (int i = 1; i <= n; i++) val1[i] = std::lower_bound(sted + 1, sted + t + 1, val1[i]) - sted;
	dfs(rt); dfs2(rt); dsu(rt, 1); write(ans);
	return 0;
}
```

### [NOIP 2016 提高组] 天天爱跑步

<<<<<<< HEAD
洛谷：https://www.luogu.com.cn/problem/P1600

ybcoj：https://oj.ybccode.com/question/detail/Y12024
=======
洛谷：https://www.luogu.com.cn/problem/P1600。

ybcoj：https://oj.ybccode.com/question/detail/Y12024。
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5

对于其中的一个玩家，其走过的路径为 $x_1->x_2->...->x_p->lca->y_q->...->y_2->y_1$。

在路径上的一个点 $i$ 能发现这个玩家，分两种情况讨论。

1. 当 $i$ 在 $x_1->lca$ 上时，需满足 $dep[x_1] - dep[i] = w[i]$，即 $dep[i] + w[i] = dep[x_1]$

2. 当 $i$ 在 $y_q->y1$ 上时，需满足 $dep[x_1]-dep[lca]+dep[i]-dep[lca]=w[i]$，即 $dep[u]-w[i]=dep[lca] \times 2 - dep[x_1]$

我们在每个点上维护两个数组 $up$ 和 $down$。

对于每个玩家，让 $x_1->lca$ 所有点的 $up[dep[x_1]]$ 和 $y_q->y_1$ 所有点的 $down[dep[lca] * 2-dep[x_1]]$ 加上 $1$，这可以使用树上差分实现。

此时，点 $i$ 能发现的玩家的数量就是 $up[dep[i]+w[i]] + down[dep[i]-w[i]]$。

但是，每个结点上开一个 $up$ 和 $down$ 不现实，内存会炸。

我们再深入探究树上差分：**所谓树上差分，就是把每个点的 $s$ 信息下拉到整个子树 $s$ 中，让点 $s$ 的信息变成整个子树 $s$ 信息的合并**。

我们再一看：其实不必考虑把差分后的树还原，把单点信息的收集转变为子树信息的收集，因此，我们可以考虑树上启发式合并，这样只需要在全局中开一个 $up$ 和 $down$ 存放当前子树的信息就够了。

<<<<<<< HEAD
一个细节：$down$ 数组下标可能为负数，为此，我们需要加上一个足够大的偏移值使其下标非负。
=======
一个细节：$down$ 数组下标可能为负数，为此，我们需要加上一个足够大的偏移值使其下面非负。
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5

时间复杂度：$O(n \times logn)$，树剖lca，常数较小，洛谷最优解第二页。

```c++
#include <cstdio>
#define isd(k) (48 <= (k) && (k) <= 57)
#define getc getchar_unlocked
#define putc putchar_unlocked

inline int read() {
	bool f = false; int x = 0; char k = getc();
	for (; !isd(k); k = getc()) if (k == '-') f = true;
	for (; isd(k); k = getc()) x = x * 10 + (k ^ 48);
	return f ? -x : x;
}

char pt[32], len;
inline void write(int x) {
	if (x < 0) { x = -x; putc('-'); }
	if (x < 10) { putc(x + '0'); return; }
	for (len = -1; x; x /= 10) pt[++len] = x % 10;
	for (; len >= 0; len--) putc(pt[len] ^ 48);
}

inline void write(int x, char c) { write(x); putc(c); }

inline void swap(int &x, int &y) { int temp = x; x = y, y = temp; }
inline int max(int x, int y) { return x > y ? x : y; }

const int N = 3e5 + 1;

int n, m, ans[N], val[N];
int head[N], nxt[N << 1], to[N << 1], tot;
int head2[N], nxt2[N << 2], to2[N << 2], wgt2[N << 2], tot2;
int siz[N], dep[N], son[N], fa[N], top[N], dfn[N], seg[N], L[N], R[N], cntd;
int up[N << 2], down[N << 2];

inline void add_edge(int u, int v) { nxt[++tot] = head[u], to[tot] = v, head[u] = tot; }
inline void add_edge2(int u, int v, int w) { nxt2[++tot2] = head2[u], to2[tot2] = v, wgt2[tot2] = w, head2[u] = tot2; }

void dfs1(int u, int p) {
	fa[u] = p, siz[u] = 1, dep[u] = dep[p] + 1;
	for (int e = head[u], v; e; e = nxt[e]) {
		v = to[e]; if (v == p) continue;
		dfs1(v, u); siz[u] += siz[v];
		if (siz[son[u]] < siz[v]) son[u] = v;
	}
}

void dfs2(int u, int t) {
	top[u] = t, dfn[u] = ++cntd, seg[cntd] = u;
	L[u] = dfn[u] + siz[son[u]] + 1, R[u] = dfn[u] + siz[u] - 1;
	if (son[u]) dfs2(son[u], t);
	for (int e = head[u], v; e; e = nxt[e]) {
		v = to[e]; if (v == fa[u] || v == son[u]) continue;
		dfs2(v, v);
	}
}

inline int lca(int x, int y) {
	while (top[x] != top[y]) {
		if (dep[top[x]] < dep[top[y]]) swap(x, y);
		x = fa[top[x]];
	} return dep[x] < dep[y] ? x : y;
}

inline void effect(int u, int k) {
	for (int e = head2[u], v, w; e; e = nxt2[e]) {
		v = to2[e], w = wgt2[e];
		if (w == 0) up[v] += k; else if (w == 1) up[v] -= k;
		else if (w == 2) down[v + N] += k; else down[v + N] -= k;
	}
}

void dsu(int u, bool keep) {
	for (int e = head[u], v; e; e = nxt[e]) { v = to[e]; if (v != fa[u] && v != son[u]) dsu(v, 0); }
	if (son[u]) dsu(son[u], 1); effect(u, 1);
	for (int i = L[u]; i <= R[u]; i++) effect(seg[i], 1);
	ans[u] = up[dep[u] + val[u]] + down[dep[u] - val[u] + N];
	if (!keep) for (int i = dfn[u]; i < dfn[u] + siz[u]; i++) effect(seg[i], -1);
}

int main() {
	n = read(), m = read();
	for (int i = 1; i < n; i++) {
		int u = read(), v = read();
		add_edge(u, v); add_edge(v, u);
	} for (int i = 1; i <= n; i++) val[i] = read();
	dfs1(1, 0); dfs2(1, 1); for (int i = 1; i <= m; i++) {
		int u = read(), v = read(), p = lca(u, v);
		add_edge2(u, dep[u], 0); add_edge2(v, (dep[p] << 1) - dep[u], 2);
		add_edge2(fa[p], dep[u], 1); add_edge2(p, (dep[p] << 1) - dep[u], 3);
	} dsu(1, 1); for (int i = 1; i <= n; i++) write(ans[i], ' ');
	return 0;
}
<<<<<<< HEAD
```
=======
```
>>>>>>> 57782b0a19f6677183130318ae0356109ee6f9b5
