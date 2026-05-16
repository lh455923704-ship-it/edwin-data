/**
 * 预置笔记数据 — 数据分析知识库
 */
const DEFAULT_CATEGORIES = [
  { id: 'python',  name: 'Python',   icon: 'code-2',       color: '#58b8ff', isDefault: true },
  { id: 'powerbi', name: 'Power BI', icon: 'bar-chart-3',   color: '#f7c948', isDefault: true },
  { id: 'excel',   name: 'Excel',    icon: 'table',         color: '#5ec269', isDefault: true },
  { id: 'sql',     name: 'SQL',      icon: 'terminal',      color: '#f78c48', isDefault: true }
];

const DEFAULT_NOTES = [

  // ==================== PYTHON ====================
  {
    id: 'py001', category: 'python', tags: ['pandas', 'io'],
    title: 'Pandas 读取 CSV / Excel 文件',
    content: `## pd.read_csv() 常用参数

\`\`\`python
import pandas as pd

# 基本读取
df = pd.read_csv('data.csv')

# 常用参数
df = pd.read_csv(
    'data.csv',
    encoding='utf-8',        # 编码
    sep=',',                 # 分隔符
    header=0,                # 表头行号
    usecols=['name', 'age'], # 只读取指定列
    dtype={'age': int},      # 指定数据类型
    parse_dates=['date'],    # 自动解析日期
    na_values=['NA', 'null'] # 自定义缺失值
)

# 读取 Excel
df = pd.read_excel('data.xlsx', sheet_name='Sheet1')

# 读取大文件时分块
for chunk in pd.read_csv('large.csv', chunksize=10000):
    process(chunk)
\`\`\`

## 常用技巧
- 先用 \`df.head()\` 和 \`df.info()\` 快速查看数据结构
- \`pd.read_csv\` 默认把第一行当表头，没有表头时设 \`header=None\`
- 读取中文 CSV 注意编码：\`encoding='gbk'\` 或 \`'utf-8'\``,
    createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z'
  },
  {
    id: 'py002', category: 'python', tags: ['pandas', 'filter'],
    title: 'Pandas 数据筛选与过滤',
    content: `## 条件筛选

\`\`\`python
# 单条件
df[df['age'] > 30]

# 多条件（用 & | ~）
df[(df['age'] > 30) & (df['city'] == '北京')]

# 用 query() — 更简洁
df.query('age > 30 and city == "北京"')

# 用 isin()
df[df['department'].isin(['技术', '产品'])]

# 用 between()
df[df['age'].between(25, 40)]

# 字符串筛选
df[df['name'].str.contains('张')]
df[df['email'].str.endswith('@gmail.com')]

# 筛选非空
df[df['phone'].notna()]

# 用 loc 精确筛选行列
df.loc[df['score'] > 80, ['name', 'score']]
\`\`\`

## 性能提示
- \`query()\` 在大数据集上比布尔索引快
- 多次筛选时尽量链式调用，避免创建中间变量`,
    createdAt: '2025-01-02T00:00:00Z', updatedAt: '2025-01-02T00:00:00Z'
  },
  {
    id: 'py003', category: 'python', tags: ['pandas', 'cleaning'],
    title: 'Pandas 缺失值处理',
    content: `## 检测缺失值

\`\`\`python
df.isna().sum()          # 每列缺失值计数
df.isna().sum() / len(df) # 缺失比例
df.isna().any(axis=1)    # 找出含缺失值的行
\`\`\`

## 处理方法

\`\`\`python
# 1. 删除
df.dropna()                    # 删除任意含 NaN 的行
df.dropna(how='all')           # 全部为 NaN 才删
df.dropna(subset=['name'])     # 只考虑指定列
df.dropna(thresh=3)            # 至少 3 个非空才保留

# 2. 填充
df.fillna(0)                   # 填充常量
df['age'].fillna(df['age'].median())  # 中位数填充
df['city'].fillna('未知')      # 类别填充
df.fillna(method='ffill')      # 前向填充
df.fillna(method='bfill')      # 后向填充

# 3. 插值
df.interpolate()               # 线性插值
df.interpolate(method='polynomial', order=2)  # 多项式插值

# 4. 分组填充
df['age'] = df.groupby('city')['age'].transform(lambda x: x.fillna(x.mean()))
\`\`\`

## 经验法则
- 缺失 <5%：可直接删除
- 缺失 5%-30%：用均值/中位数/众数填充
- 缺失 >30%：考虑删除该列或作为"未知"类别`,
    createdAt: '2025-01-03T00:00:00Z', updatedAt: '2025-01-03T00:00:00Z'
  },
  {
    id: 'py004', category: 'python', tags: ['pandas', 'groupby'],
    title: 'Pandas GroupBy 分组聚合',
    content: `## 基本用法

\`\`\`python
# 单列分组
df.groupby('department')['salary'].mean()

# 多列分组
df.groupby(['department', 'city'])['salary'].agg(['mean', 'count'])

# agg 多函数
df.groupby('department').agg({
    'salary': ['mean', 'max', 'min'],
    'name': 'count'
})

# 自定义聚合函数
df.groupby('team')['score'].agg(lambda x: x.quantile(0.9))
\`\`\`

## transform — 保留原形状

\`\`\`python
# 计算组内占比
df['pct'] = df['sales'] / df.groupby('region')['sales'].transform('sum')

# 组内排名
df['rank'] = df.groupby('dept')['salary'].transform('rank', ascending=False)
\`\`\`

## 遍历分组

\`\`\`python
for name, group in df.groupby('category'):
    print(name, len(group))
\`\`\`

## 常见聚合函数
| 函数 | 用途 |
|------|------|
| sum | 求和 |
| mean | 均值 |
| count | 计数 |
| std | 标准差 |
| min / max | 最小/最大 |
| first / last | 首个/末个 |
| nunique | 去重计数 |`,
    createdAt: '2025-01-04T00:00:00Z', updatedAt: '2025-01-04T00:00:00Z'
  },
  {
    id: 'py005', category: 'python', tags: ['pandas', 'merge'],
    title: 'Pandas 数据合并：Merge / Join / Concat',
    content: `## merge() — 类似 SQL JOIN

\`\`\`python
# 内连接
pd.merge(df1, df2, on='id')

# 左连接
pd.merge(df1, df2, on='id', how='left')

# 右连接
pd.merge(df1, df2, on='id', how='right')

# 全外连接
pd.merge(df1, df2, on='id', how='outer')

# 多列关联
pd.merge(df1, df2, on=['key1', 'key2'])

# 左右 key 不同名
pd.merge(df1, df2, left_on='user_id', right_on='id')

# 按索引关联
pd.merge(df1, df2, left_index=True, right_index=True)
\`\`\`

## concat() — 纵向/横向拼接

\`\`\`python
# 纵向堆叠
pd.concat([df1, df2], ignore_index=True)

# 横向拼接
pd.concat([df1, df2], axis=1)

# 按 key 对齐
pd.concat([df1, df2], keys=['A组', 'B组'])
\`\`\`

## join() — 按索引关联

\`\`\`python
df1.join(df2, on='key', how='left', lsuffix='_L', rsuffix='_R')
\`\`\`

## 验证合并结果
合并后一定检查：\`len(df)\` 是否与预期一致，有无意外膨胀。`,
    createdAt: '2025-01-05T00:00:00Z', updatedAt: '2025-01-05T00:00:00Z'
  },
  {
    id: 'py006', category: 'python', tags: ['numpy', 'array'],
    title: 'NumPy 常用数组操作',
    content: `## 创建数组

\`\`\`python
import numpy as np

np.array([1, 2, 3])               # 从列表创建
np.zeros((3, 4))                  # 全 0 矩阵
np.ones((2, 3))                   # 全 1 矩阵
np.eye(4)                         # 单位矩阵
np.arange(0, 10, 2)               # [0, 2, 4, 6, 8]
np.linspace(0, 1, 5)              # 等间距 [0, 0.25, 0.5, 0.75, 1]
np.random.randn(3, 2)             # 标准正态分布
np.random.randint(0, 100, (2,3))  # 随机整数
\`\`\`

## 数组运算

\`\`\`python
a + b          # 逐元素加
a * b          # 逐元素乘
a @ b          # 矩阵乘法（或 np.dot(a,b)）
np.sum(a, axis=0)  # 按列求和
np.mean(a, axis=1) # 按行求均值
a.reshape(3, 4)    # 改变形状
a.T                # 转置
np.concatenate([a, b], axis=0)  # 拼接
\`\`\`

## 常用函数

\`\`\`python
np.where(condition, a, b)  # 条件选择
np.unique(a)               # 去重
np.sort(a)                 # 排序
np.percentile(a, 90)       # 百分位数
np.clip(a, 0, 100)         # 裁剪范围
\`\`\``,
    createdAt: '2025-01-06T00:00:00Z', updatedAt: '2025-01-06T00:00:00Z'
  },
  {
    id: 'py007', category: 'python', tags: ['matplotlib', 'visualization'],
    title: 'Matplotlib 基础绘图',
    content: `## 折线图 + 散点图

\`\`\`python
import matplotlib.pyplot as plt

plt.figure(figsize=(10, 6))
plt.plot(x, y, 'b-', linewidth=2, label='销售额')
plt.scatter(x2, y2, c='red', s=50, alpha=0.6, label='异常点')
plt.xlabel('月份')
plt.ylabel('金额（万元）')
plt.title('月度销售趋势')
plt.legend()
plt.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig('chart.png', dpi=150)
plt.show()
\`\`\`

## 子图

\`\`\`python
fig, axes = plt.subplots(2, 2, figsize=(12, 10))
axes[0, 0].bar(x, y)
axes[0, 1].hist(data, bins=30)
axes[1, 0].boxplot(df['value'])
axes[1, 1].pie(sizes, labels=labels, autopct='%1.1f%%')
\`\`\`

## 中文显示

\`\`\`python
plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei']
plt.rcParams['axes.unicode_minus'] = False
\`\`\`

## 常用图表
| 图表 | 函数 | 适用场景 |
|------|------|---------|
| 折线图 | plot() | 趋势 |
| 柱状图 | bar() | 对比 |
| 散点图 | scatter() | 相关性 |
| 直方图 | hist() | 分布 |
| 箱线图 | boxplot() | 离群值 |
| 饼图 | pie() | 占比 |`,
    createdAt: '2025-01-07T00:00:00Z', updatedAt: '2025-01-07T00:00:00Z'
  },
  {
    id: 'py008', category: 'python', tags: ['seaborn', 'visualization'],
    title: 'Seaborn 统计可视化',
    content: `## 分类对比

\`\`\`python
import seaborn as sns

# 箱线图
sns.boxplot(data=df, x='category', y='value')

# 小提琴图（分布+箱线）
sns.violinplot(data=df, x='category', y='value')

# 柱状图 + 误差线
sns.barplot(data=df, x='month', y='sales', hue='region')
\`\`\`

## 关系与分布

\`\`\`python
# 散点图 + 回归线
sns.regplot(data=df, x='price', y='sales')

# 成对关系图（多变量）
sns.pairplot(df[['price', 'sales', 'rating', 'reviews']])

# 分布图
sns.histplot(data=df, x='age', bins=30, kde=True)

# 相关性热力图
sns.heatmap(df.corr(), annot=True, cmap='coolwarm', center=0)
\`\`\`

## 样式设置

\`\`\`python
sns.set_style('whitegrid')
sns.set_palette('husl')
sns.set_context('notebook', font_scale=1.2)
\`\`\`

## Seaborn vs Matplotlib
- **Seaborn**：统计图表更方便，默认样式美观，与 Pandas 无缝集成
- **Matplotlib**：更底层，自定义灵活，适合精细化调整`,
    createdAt: '2025-01-08T00:00:00Z', updatedAt: '2025-01-08T00:00:00Z'
  },
  {
    id: 'py009', category: 'python', tags: ['pandas', 'timeseries'],
    title: 'Pandas 时间序列处理',
    content: `## 生成日期序列

\`\`\`python
# 日期范围
pd.date_range('2024-01-01', periods=365, freq='D')
pd.date_range('2024-01-01', '2024-12-31', freq='W-MON')  # 每周一
pd.date_range('2024-01-01', '2024-12-31', freq='MS')     # 每月初

# 常用频率
# D=日 W=周 M=月末 MS=月初 Q=季末 H=小时 T/min=分钟
\`\`\`

## 日期索引操作

\`\`\`python
df.set_index('date', inplace=True)

# 按日期筛选
df['2024-03']          # 2024年3月
df['2024-Q1']          # 第一季度
df['2024-03-01':'2024-03-15']  # 日期范围

# 重采样
df.resample('W').sum()       # 按周汇总
df.resample('M').mean()      # 按月平均
df.resample('Q').agg({'sales':'sum', 'orders':'count'})

# 滑动窗口
df['ma_7'] = df['value'].rolling(window=7).mean()   # 7日移动平均
df['ema'] = df['value'].ewm(span=7).mean()           # 指数加权
\`\`\`

## 日期属性提取

\`\`\`python
df['year'] = df['date'].dt.year
df['month'] = df['date'].dt.month
df['dayofweek'] = df['date'].dt.dayofweek   # 0=周一
df['quarter'] = df['date'].dt.quarter
df['week_of_year'] = df['date'].dt.isocalendar().week
\`\`\``,
    createdAt: '2025-01-09T00:00:00Z', updatedAt: '2025-01-09T00:00:00Z'
  },
  {
    id: 'py010', category: 'python', tags: ['pandas', 'pivot'],
    title: 'Pandas 数据透视表与交叉表',
    content: `## pivot_table()

\`\`\`python
# 基本透视
pd.pivot_table(df,
    values='sales',
    index='region',
    columns='category',
    aggfunc='sum',
    fill_value=0,
    margins=True          # 添加汇总行列
)

# 多值多函数
pd.pivot_table(df,
    values=['sales', 'quantity'],
    index=['region', 'city'],
    aggfunc={'sales': 'sum', 'quantity': 'mean'}
)
\`\`\`

## crosstab() — 交叉表（频数统计）

\`\`\`python
pd.crosstab(df['gender'], df['department'],
    normalize='index',   # 按行百分比
    margins=True
)

# 带值的交叉表
pd.crosstab(df['region'], df['category'],
    values=df['sales'], aggfunc='mean')
\`\`\`

## melt() — 宽表转长表

\`\`\`python
pd.melt(df,
    id_vars=['name', 'date'],      # 保持不变的列
    value_vars=['sales', 'cost'],  # 要融化的列
    var_name='metric',
    value_name='amount'
)
\`\`\`

## 常见场景
- **pivot_table**：Excel 透视表的 Python 版本
- **crosstab**：快速频数统计和比例分析
- **melt**：为 Seaborn 等可视化库准备长格式数据`,
    createdAt: '2025-01-10T00:00:00Z', updatedAt: '2025-01-10T00:00:00Z'
  },
  {
    id: 'py011', category: 'python', tags: ['pandas', 'apply'],
    title: 'Pandas apply / map / applymap 用法',
    content: `## apply — 对行/列应用函数

\`\`\`python
# 对列（默认 axis=0）
df['score_level'] = df['score'].apply(lambda x: '高' if x > 80 else '低')

# 对行（axis=1）
df['total'] = df.apply(lambda row: row['math'] + row['english'], axis=1)

# 返回 Series（多列结果）
df[['mean', 'std']] = df.apply(lambda row: pd.Series([row.mean(), row.std()]), axis=1)
\`\`\`

## map — Series 值映射

\`\`\`python
# 字典映射
df['city_cn'] = df['city'].map({'BJ': '北京', 'SH': '上海'})

# 函数映射
df['name_len'] = df['name'].map(len)
\`\`\`

## applymap — DataFrame 逐元素

\`\`\`python
# 格式化所有数值
df.select_dtypes('number').applymap(lambda x: f'{x:.2f}')
\`\`\`

## 性能建议
- 优先用向量化操作（直接对列运算）
- 其次是 \`apply\`，最后才是 for 循环
- 大数据集避免 \`applymap\`，用 \`np.where\` 等替代`,
    createdAt: '2025-01-11T00:00:00Z', updatedAt: '2025-01-11T00:00:00Z'
  },
  {
    id: 'py012', category: 'python', tags: ['sklearn', 'ml'],
    title: 'Scikit-learn 机器学习基础流程',
    content: `## 标准流程

\`\`\`python
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix

# 1. 划分数据
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 2. 特征缩放
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)  # 注意：用 transform，不是 fit_transform

# 3. 训练
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train_scaled, y_train)

# 4. 预测
y_pred = model.predict(X_test_scaled)

# 5. 评估
print(classification_report(y_test, y_pred))
print(confusion_matrix(y_test, y_pred))

# 6. 特征重要性
for name, imp in zip(X.columns, model.feature_importances_):
    print(f'{name}: {imp:.4f}')
\`\`\`

## 常用模型
| 任务 | 模型 |
|------|------|
| 分类 | LogisticRegression, RandomForestClassifier, XGBClassifier |
| 回归 | LinearRegression, RandomForestRegressor, XGBRegressor |
| 聚类 | KMeans, DBSCAN |
| 降维 | PCA, TSNE |`,
    createdAt: '2025-01-12T00:00:00Z', updatedAt: '2025-01-12T00:00:00Z'
  },
  {
    id: 'py013', category: 'python', tags: ['pandas', 'string'],
    title: 'Pandas 字符串处理与正则',
    content: `## str 访问器

\`\`\`python
# 基本操作
df['name'].str.upper()
df['name'].str.strip()
df['name'].str.replace('_', ' ')
df['email'].str.split('@').str[1]   # 提取域名

# 条件判断
df['is_gmail'] = df['email'].str.contains('gmail', case=False)
df['name_len'] = df['name'].str.len()
\`\`\`

## 正则提取

\`\`\`python
# extract — 提取捕获组
df[['area_code', 'phone']] = df['phone'].str.extract(r'\((\d+)\)(.+)')

# extractall — 提取所有匹配
df['phone'].str.extractall(r'(\d+)')

# 清洗：只保留数字
df['phone'] = df['phone'].str.replace(r'\D', '', regex=True)

# 查找包含数字的行
df[df['code'].str.match(r'^[A-Z]{2}\d{4}$')]
\`\`\`

## 常用正则
| 模式 | 含义 |
|------|------|
| \`\d+\` | 一个或多个数字 |
| \`[A-Z]+\` | 一个大写字母以上 |
| \`\w+\` | 单词字符 |
| \`^\` / \`$\` | 开始/结束 |
| \`(abc)\` | 捕获组 |`,
    createdAt: '2025-01-13T00:00:00Z', updatedAt: '2025-01-13T00:00:00Z'
  },
  {
    id: 'py014', category: 'python', tags: ['pandas', 'performance'],
    title: 'Pandas 性能优化技巧',
    content: `## 数据类型优化

\`\`\`python
# 用更小的数据类型节省内存
df['age'] = df['age'].astype('int8')          # -128 ~ 127
df['amount'] = df['amount'].astype('float32')  # 代替 float64

# 类别型变量
df['city'] = df['city'].astype('category')     # 重复值多时大幅节省内存

# 查看内存占用
df.info(memory_usage='deep')
\`\`\`

## 加速技巧

\`\`\`python
# 1. 向量化代替循环
df['total'] = df['a'] + df['b']      # 快
# 不要用 for row in df.iterrows()  # 慢

# 2. 用 numpy 函数
df['log_val'] = np.log(df['val'])    # 快于 .apply(math.log)

# 3. 提前过滤减少数据量
df_filtered = df[df['status'] == 'active']
result = df_filtered.groupby('city')['amount'].sum()

# 4. eval() / query() 加速
df['total'] = df.eval('price * quantity')
df.query('age > 30 and city == "北京"')
\`\`\`

## 大数据集策略
- 用 \`usecols\` 只读需要的列
- 用 \`chunksize\` 分块处理
- 考虑 Dask 或 Polars 替代 Pandas`,
    createdAt: '2025-01-14T00:00:00Z', updatedAt: '2025-01-14T00:00:00Z'
  },
  {
    id: 'py015', category: 'python', tags: ['matplotlib', 'seaborn', 'cheatsheet'],
    title: 'Python 可视化速查表',
    content: `## 图表选择指南

| 分析目的 | 推荐图表 | 函数 |
|---------|---------|------|
| 趋势变化 | 折线图 | plt.plot() / sns.lineplot() |
| 类别对比 | 柱状图 | plt.bar() / sns.barplot() |
| 占比构成 | 饼图/环形图 | plt.pie() |
| 变量分布 | 直方图/密度图 | sns.histplot(kde=True) |
| 相关性 | 散点图/热力图 | sns.scatterplot() / sns.heatmap() |
| 排序对比 | 水平柱状图 | plt.barh() |
| 离群值检测 | 箱线图 | sns.boxplot() |
| 多维对比 | 分组柱状图/气泡图 | sns.barplot(hue=) / plt.scatter(s=) |

## 快速美化清单
\`\`\`python
sns.set_style('whitegrid')
plt.rcParams['font.sans-serif'] = ['Microsoft YaHei']
plt.rcParams['axes.unicode_minus'] = False
plt.tight_layout()    # 防重叠
plt.savefig('out.png', dpi=150, bbox_inches='tight')
\`\`\``,
    createdAt: '2025-01-15T00:00:00Z', updatedAt: '2025-01-15T00:00:00Z'
  },

  // ==================== POWER BI ====================
  {
    id: 'pb001', category: 'powerbi', tags: ['dax', 'calculate'],
    title: 'DAX — CALCULATE 函数详解',
    content: `## CALCULATE 语法

\`\`\`dax
CALCULATE(<表达式>, <筛选器1>, <筛选器2>, ...)
\`\`\`

CALCULATE 是 DAX 中最重要的函数，它**改变筛选上下文**来计算表达式。

## 常用示例

\`\`\`dax
-- 计算 2024 年总销售额
CALCULATE(
    SUM('Sales'[Amount]),
    'Date'[Year] = 2024
)

-- 计算北京地区的利润
CALCULATE(
    SUM('Sales'[Profit]),
    'Store'[City] = "北京"
)

-- 多条件
CALCULATE(
    [Total Sales],
    'Product'[Category] = "电子产品",
    'Date'[Year] >= 2023
)

-- 移除筛选器
CALCULATE(
    [Total Sales],
    ALL('Product')  -- 忽略产品筛选
)

-- 占总额的比例
DIVIDE(
    [Total Sales],
    CALCULATE([Total Sales], ALL('Product'))
)
\`\`\`

## 关键理解
- CALCULATE 的筛选参数会**覆盖**已有的外部筛选
- 多个筛选参数是 **AND** 关系
- 用 \`REMOVEFILTERS()\` 或 \`ALL()\` 移除筛选`,
    createdAt: '2025-02-01T00:00:00Z', updatedAt: '2025-02-01T00:00:00Z'
  },
  {
    id: 'pb002', category: 'powerbi', tags: ['dax', 'filter'],
    title: 'DAX — FILTER 与迭代函数',
    content: `## FILTER 函数

\`\`\`dax
-- 返回满足条件的表
FILTER('Sales', 'Sales'[Amount] > 1000)

-- 配合 CALCULATE
CALCULATE(
    [Total Sales],
    FILTER('Product', 'Product'[Price] > 500)
)
\`\`\`

## 迭代函数 (X 函数)

以 X 结尾的函数逐行计算：

\`\`\`dax
-- SUMX: 逐行计算后求和
SUMX('Sales', 'Sales'[Quantity] * 'Sales'[UnitPrice])

-- AVERAGEX: 逐行计算后求平均
AVERAGEX('Orders', 'Orders'[Revenue] - 'Orders'[Cost])

-- RANKX: 排名
RANKX(ALL('Product'), [Total Sales])

-- MAXX / MINX
MAXX('Employee', 'Employee'[Salary])
\`\`\`

## FILTER vs 直接布尔筛选

\`\`\`dax
-- 直接筛选（推荐，性能更好）
CALCULATE([Total], 'Product'[Price] > 100)

-- FILTER 嵌套（需遍历整表时才用）
CALCULATE(
    [Total],
    FILTER('Sales', 'Sales'[Amount] > [Avg Amount])
)
\`\`\`

> 能用直接布尔筛选就不要用 FILTER，FILTER 会遍历整个表。`,
    createdAt: '2025-02-02T00:00:00Z', updatedAt: '2025-02-02T00:00:00Z'
  },
  {
    id: 'pb003', category: 'powerbi', tags: ['dax', 'time-intelligence'],
    title: 'DAX — 时间智能函数',
    content: `## 同比 / 环比

\`\`\`dax
-- 去年同期
SAMEPERIODLASTYEAR('Date'[Date])

-- 去年同期销售额
CALCULATE(
    [Total Sales],
    SAMEPERIODLASTYEAR('Date'[Date])
)

-- 同比增长率
DIVIDE(
    [Total Sales] - [Sales LY],
    [Sales LY]
)

-- 环比（上月）
CALCULATE(
    [Total Sales],
    PREVIOUSMONTH('Date'[Date])
)
\`\`\`

## 累计计算

\`\`\`dax
-- 年初至今 (YTD)
TOTALYTD([Total Sales], 'Date'[Date])

-- 季度至今 (QTD)
TOTALQTD([Total Sales], 'Date'[Date])

-- 月初至今 (MTD)
TOTALMTD([Total Sales], 'Date'[Date])
\`\`\`

## 日期偏移

\`\`\`dax
DATEADD('Date'[Date], -1, YEAR)     -- 上一年同一天
DATEADD('Date'[Date], -1, MONTH)    -- 上月同一天
DATEADD('Date'[Date], -7, DAY)      -- 7天前
\`\`\`

## 前置条件
时间智能函数要求：
1. 有独立的**日期维度表**
2. 日期表包含**连续无间断**的日期
3. 在模型中**标记为日期表**`,
    createdAt: '2025-02-03T00:00:00Z', updatedAt: '2025-02-03T00:00:00Z'
  },
  {
    id: 'pb004', category: 'powerbi', tags: ['dax', 'modeling'],
    title: 'Power BI 数据建模：星型架构',
    content: `## 星型架构 (Star Schema)

事实表 + 维度表，形如星型：

\`\`\`
         Dim_Product(产品维度)
              |
Dim_Date(日期) — Fact_Sales(销售事实) — Dim_Store(门店维度)
              |
        Dim_Customer(客户维度)
\`\`\`

## 设计原则

| 组件 | 说明 | 示例 |
|------|------|------|
| **事实表** | 业务度量 + 外键 | Sales(OrderID, DateKey, ProductKey, StoreKey, Amount, Quantity) |
| **维度表** | 描述性属性 | Product(ProductKey, Name, Category, Brand) |

## 最佳实践
1. **事实表**只存数值度量和外键，不存描述信息
2. **维度表**存所有文本/分类/层级信息
3. 使用**代理键**（整数 ID）而非业务键做关联
4. 日期维度必须连续，包含所有日期（包括无交易的日期）
5. 避免雪花型（维度再关联维度），尽量展平为星型

## 关系设置
- 一对多（维度 → 事实）
- 单方向筛选（维度筛选事实）
- 交叉筛选方向：Both 需谨慎使用`,
    createdAt: '2025-02-04T00:00:00Z', updatedAt: '2025-02-04T00:00:00Z'
  },
  {
    id: 'pb005', category: 'powerbi', tags: ['dax', 'basics'],
    title: 'DAX — 度量值 vs 计算列',
    content: `## 核心区别

| | 度量值 (Measure) | 计算列 (Calculated Column) |
|---|---|---|
| **计算时机** | 查询时动态计算 | 数据刷新时计算 |
| **存储** | 不占空间 | 存在表中占空间 |
| **结果** | 单个值 | 每行一个值 |
| **用途** | 聚合/汇总 | 行级计算/分类 |
| **语法** | 需要聚合函数包裹 | 直接写行级表达式 |

## 度量值示例

\`\`\`dax
Total Sales = SUM('Sales'[Amount])
Profit Margin = DIVIDE(SUM('Sales'[Profit]), SUM('Sales'[Amount]))
YoY Growth = DIVIDE([Total Sales] - [Sales LY], [Sales LY])
\`\`\`

## 计算列示例

\`\`\`dax
-- 在 Sales 表中
Total Line = 'Sales'[Quantity] * 'Sales'[UnitPrice]
Age Group = IF('Customer'[Age] < 30, "青年", IF('Customer'[Age] < 50, "中年", "老年"))
\`\`\`

## 建议
- **能用度量值就不要用计算列**（省内存）
- 计算列用于：切片器分类、关联键、行级条件判断
- 度量值用于：所有需要动态聚合的场景`,
    createdAt: '2025-02-05T00:00:00Z', updatedAt: '2025-02-05T00:00:00Z'
  },
  {
    id: 'pb006', category: 'powerbi', tags: ['visualization', 'design'],
    title: 'Power BI 可视化类型选择',
    content: `## 图表选择矩阵

| 分析场景 | 推荐图表 | 说明 |
|---------|---------|------|
| 排名对比 | 水平柱状图 | 标签易读，适合类别多 |
| 时间趋势 | 折线图/面积图 | 强调变化趋势 |
| 构成占比 | 堆叠柱状图/环形图 | 看部分与整体关系 |
| 相关性 | 散点图/气泡图 | X/Y轴 + 气泡大小 |
| 地理分布 | 地图/填充地图 | 区域数据 |
| KPI 展示 | 卡片/多行卡片 | 关键数字一目了然 |
| 目标 vs 实际 | 仪表盘/子弹图 | 进度/达成率 |
| 多维对比 | 矩阵/表格 | 精细数据查看 |
| 分布形态 | 直方图/箱线图 | 数据分布特征 |

## 设计原则
1. **简洁优先**：去掉不必要的网格线、图例边框
2. **颜色克制**：主色 + 强调色，不超过 5 种
3. **排序有据**：按数值排序而非字母序
4. **交互引导**：关键图表做交叉筛选
5. **移动端适配**：重要 KPI 放顶部`,
    createdAt: '2025-02-06T00:00:00Z', updatedAt: '2025-02-06T00:00:00Z'
  },
  {
    id: 'pb007', category: 'powerbi', tags: ['powerquery', 'etl'],
    title: 'Power Query 常用操作',
    content: `## M 语言基础操作

### 数据清洗
- **删除空行**：Home → Remove Rows → Remove Blank Rows
- **填充**：Transform → Fill → Down/Up
- **拆分列**：Transform → Split Column → By Delimiter
- **透视/逆透视**：Transform → Pivot/Unpivot Columns
- **分组依据**：Transform → Group By

### 常用 M 函数

\`\`\`m
// 添加条件列
Table.AddColumn(Source, "Status", each if [Amount] > 1000 then "高" else "低")

// 提取年份
Table.AddColumn(Source, "Year", each Date.Year([OrderDate]))

// 文本处理
Text.Upper([Name])
Text.Contains([Email], "@gmail.com")

// 合并查询（类似 VLOOKUP）
Table.NestedJoin(Table1, {"ID"}, Table2, {"ID"}, "NewCol", JoinKind.LeftOuter)
\`\`\`

## 最佳实践
1. 每一步命名清晰，方便后续维护
2. 尽量在 Power Query 层完成数据清洗，而非 DAX
3. 减少不必要的列，提升刷新速度
4. 使用参数化查询处理动态数据源`,
    createdAt: '2025-02-07T00:00:00Z', updatedAt: '2025-02-07T00:00:00Z'
  },
  {
    id: 'pb008', category: 'powerbi', tags: ['dax', 'rank'],
    title: 'DAX — RANKX 排名与 TOP N',
    content: `## RANKX 基本用法

\`\`\`dax
-- 按销售额排名
Product Rank = RANKX(ALL('Product'), [Total Sales])

-- 分组排名
Category Rank = RANKX(
    ALL('Product'[Product Name]),
    [Total Sales]
)
\`\`\`

## TOP N 分析

\`\`\`dax
-- TOP 10 产品销售额
Top10 Sales = CALCULATE(
    [Total Sales],
    TOPN(10, 'Product', [Total Sales])
)

-- TOP 10 动态排名表
TOPN(10, VALUES('Product'[Product Name]), [Total Sales])
\`\`\`

## TOP N + 其他

\`\`\`dax
-- TOP 10 客户占总比
Top10 Customer % = DIVIDE(
    CALCULATE([Total Sales], TOPN(10, 'Customer', [Total Sales])),
    CALCULATE([Total Sales], ALL('Customer'))
)
\`\`\`

## 常见 RANKX 陷阱
- 第三个参数省略时默认 DESC（降序）
- 跳过参数：SKIP（跳过并列） vs DENSE（连续排名）
- 务必使用 ALL() 或 ALLSELECTED() 清除上下文`,
    createdAt: '2025-02-08T00:00:00Z', updatedAt: '2025-02-08T00:00:00Z'
  },
  {
    id: 'pb009', category: 'powerbi', tags: ['dax', 'context'],
    title: 'DAX — 上下文转换与 CALCULATE 进阶',
    content: `## 两类上下文

| 类型 | 来源 | 示例 |
|------|------|------|
| 筛选上下文 | 切片器、图表轴、筛选器 | 选"2024年"后所有计算仅基于2024 |
| 行上下文 | 迭代函数、计算列 | SUMX 逐行遍历时"当前行" |

## 上下文转换 (Context Transition)

当 CALCULATE 用于**行上下文**中时，行上下文自动转为筛选上下文：

\`\`\`dax
-- 计算列中：每行计算该客户的订单数
OrderCount = CALCULATE(COUNTROWS('Orders'))

-- measure 中配合迭代
CALCULATE(
    [Total Sales],
    FILTER('Product',
        CALCULATE(SUM('Sales'[Quantity])) > 100
    )
)
\`\`\`

## CALCULATE 筛选行为

\`\`\`dax
-- 外部筛选 vs CALCULATE 筛选
-- 结果：CALCULATE 筛选会覆盖同名列的外部筛选
-- 例：外部选"北京"，CALCULATE 设 City="上海" → 结果为上海
\`\`\`

## KEEPFILTERS — 保留外部筛选

\`\`\`dax
CALCULATE(
    [Total Sales],
    KEEPFILTERS('Product'[Category] = "电子产品")
)
-- 此时是 AND 关系，而不是覆盖
\`\`\``,
    createdAt: '2025-02-09T00:00:00Z', updatedAt: '2025-02-09T00:00:00Z'
  },
  {
    id: 'pb010', category: 'powerbi', tags: ['dax', 'time-intelligence', 'cheatsheet'],
    title: 'DAX 常用函数速查表',
    content: `## 聚合函数

| 函数 | 用途 |
|------|------|
| SUM | 求和 |
| AVERAGE | 平均值 |
| COUNT / COUNTROWS | 计数 |
| DISTINCTCOUNT | 去重计数 |
| MIN / MAX | 最小/最大值 |
| DIVIDE(A, B, 0) | 安全除法 |

## 逻辑函数

| 函数 | 用途 |
|------|------|
| IF(cond, a, b) | 条件判断 |
| SWITCH(expr, v1, r1, v2, r2, else) | 多条件 |
| AND / OR / NOT | 逻辑运算 |
| ISBLANK / ISERROR | 空值/错误检测 |

## 筛选函数

| 函数 | 用途 |
|------|------|
| CALCULATE | 改变上下文计算 |
| FILTER | 筛选表 |
| ALL / ALLEXCEPT | 移除筛选 |
| ALLSELECTED | 保留外部筛选 |
| VALUES / DISTINCT | 返回唯一值 |
| RELATED | 从维度表取字段 |
| RELATEDTABLE | 从事实表取关联行 |

## 时间智能

| 函数 | 用途 |
|------|------|
| TOTALYTD / TOTALQTD / TOTALMTD | 年初/季初/月初至今 |
| SAMEPERIODLASTYEAR | 去年同期 |
| PREVIOUSMONTH / PREVIOUSDAY | 上月/昨天 |
| DATEADD | 日期偏移 |`,
    createdAt: '2025-02-10T00:00:00Z', updatedAt: '2025-02-10T00:00:00Z'
  },

  // ==================== EXCEL ====================
  {
    id: 'ex001', category: 'excel', tags: ['lookup', 'vlookup'],
    title: 'VLOOKUP 函数完全指南',
    content: `## 语法

\`\`\`
VLOOKUP(查找值, 表格区域, 返回列号, [匹配类型])
\`\`\`

## 基本示例

\`\`\`
=VLOOKUP(A2, $D$2:$F$100, 2, FALSE)
-- 在 D2:F100 的第一列中查找 A2，返回第 2 列的值，精确匹配
\`\`\`

## 关键要点

| 参数 | 说明 |
|------|------|
| 查找值 | 必须在查找区域的**第一列** |
| 表格区域 | 建议用**绝对引用** $ |
| 返回列号 | 从查找区域第一列开始数 |
| FALSE | 精确匹配（推荐） |
| TRUE | 近似匹配（要求数据升序排列） |

## 常见错误

| 错误 | 原因 |
|------|------|
| #N/A | 找不到匹配值 |
| #REF! | 返回列号超出区域范围 |
| #VALUE! | 查找值类型不匹配 |

## VLOOKUP 限制
- 只能**从左往右**查
- 插入列时列号会变化
- 大数据量时较慢

> Excel 365 / 2021 推荐使用 **XLOOKUP** 替代。`,
    createdAt: '2025-03-01T00:00:00Z', updatedAt: '2025-03-01T00:00:00Z'
  },
  {
    id: 'ex002', category: 'excel', tags: ['lookup', 'xlookup'],
    title: 'XLOOKUP — VLOOKUP 的升级替代',
    content: `## 语法

\`\`\`
XLOOKUP(查找值, 查找列, 返回列, [未找到值], [匹配模式], [搜索模式])
\`\`\`

## 对比 VLOOKUP

\`\`\`
=VLOOKUP(A2, D:F, 2, FALSE)         -- 旧方式
=XLOOKUP(A2, D:D, E:E, "未找到")     -- 新方式
\`\`\`

## XLOOKUP 优势
1. **不限于从左往右**：查找列和返回列独立指定
2. **默认精确匹配**：不需要写 FALSE
3. **可自定义未找到时的返回值**："未找到" 代替 #N/A
4. **支持通配符**：匹配模式设为 2
5. **支持逆向查找**：从下往上搜

## 示例

\`\`\`
-- 反向查找（从右往左）
=XLOOKUP(A2, C:C, A:A)

-- 模糊查找（薪资等级）
=XLOOKUP(B2, {0,5000,10000,20000}, {"低","中","高","特高"}, , -1)
-- -1: 找不到时取下一个较小的值

-- 通配符查找
=XLOOKUP("*"&A2&"*", B:B, C:C, , 2)

-- 多条件查找
=XLOOKUP(A2&B2, C:C&D:D, E:E)
\`\`\`

> 仅 Excel 365 / 2021+ 支持。旧版用 INDEX-MATCH。`,
    createdAt: '2025-03-02T00:00:00Z', updatedAt: '2025-03-02T00:00:00Z'
  },
  {
    id: 'ex003', category: 'excel', tags: ['lookup', 'index-match'],
    title: 'INDEX-MATCH 万能查找组合',
    content: `## 语法

\`\`\`
INDEX(返回区域, MATCH(查找值, 查找区域, 0))
\`\`\`

## 基本用法

\`\`\`
=INDEX(E:E, MATCH(A2, D:D, 0))
-- 在 D 列找 A2，返回对应 E 列的值
\`\`\`

## 对比 VLOOKUP

| 功能 | INDEX-MATCH | VLOOKUP |
|------|------------|---------|
| 左→右查找 | ✓ | ✓ |
| 右→左查找 | ✓ | ✗ |
| 插入列免维护 | ✓ | ✗ |
| 语法简洁 | ✗ | ✓ |
| 性能 | 快 | 大数据慢 |

## 进阶用法

\`\`\`
-- 双向查找（行列交叉）
=INDEX(B2:F100, MATCH(H2, A2:A100, 0), MATCH(H3, B1:F1, 0))

-- 多条件查找
=INDEX(E:E, MATCH(1, (A:A=H2)*(B:B=H3), 0))
-- Ctrl+Shift+Enter (三键数组公式)
\`\`\`

## 建议
- Excel 365 优先用 **XLOOKUP**
- 旧版本或复杂矩阵查找用 **INDEX-MATCH**
- 简单查找用 **VLOOKUP** 即可`,
    createdAt: '2025-03-03T00:00:00Z', updatedAt: '2025-03-03T00:00:00Z'
  },
  {
    id: 'ex004', category: 'excel', tags: ['aggregate', 'sumifs'],
    title: 'SUMIFS / COUNTIFS / AVERAGEIFS 多条件统计',
    content: `## SUMIFS 语法

\`\`\`
SUMIFS(求和区域, 条件区域1, 条件1, 条件区域2, 条件2, ...)
\`\`\`

## 示例

\`\`\`
-- 2024年电子产品销售额
=SUMIFS(C:C, A:A, 2024, B:B, "电子产品")

-- 北京地区金额>1000的订单
=SUMIFS(F:F, D:D, "北京", E:E, ">1000")

-- 使用通配符
=SUMIFS(C:C, B:B, "*电子*")    -- 含"电子"的

-- 日期范围
=SUMIFS(E:E, D:D, ">=2024-01-01", D:D, "<=2024-12-31")
\`\`\`

## COUNTIFS

\`\`\`
-- 满足多条件的记录数
=COUNTIFS(A:A, "已完成", B:B, ">=2024-07-01")
\`\`\`

## AVERAGEIFS

\`\`\`
=AVERAGEIFS(C:C, A:A, "北京", B:B, ">1000")
\`\`\`

## 技巧
- 条件中的比较运算符需用引号：\`">1000"\`
- 可以用单元格引用：\`">"&G1\`
- 区域大小必须一致`,
    createdAt: '2025-03-04T00:00:00Z', updatedAt: '2025-03-04T00:00:00Z'
  },
  {
    id: 'ex005', category: 'excel', tags: ['logic', 'if'],
    title: 'IF / IFS / SWITCH 逻辑函数',
    content: `## IF 基本用法

\`\`\`
=IF(A2>60, "及格", "不及格")
=IF(A2>=90, "优秀", IF(A2>=80, "良好", IF(A2>=60, "及格", "不及格")))  -- 嵌套
\`\`\`

## IFS — 多条件（Excel 2019+）

\`\`\`
=IFS(
    A2>=90, "优秀",
    A2>=80, "良好",
    A2>=60, "及格",
    TRUE, "不及格"
)
\`\`\`

## SWITCH — 等值匹配

\`\`\`
=SWITCH(B2,
    "BJ", "北京",
    "SH", "上海",
    "GZ", "广州",
    "未知城市"
)
\`\`\`

## AND / OR 组合

\`\`\`
=IF(AND(A2>=60, B2>=60), "两科都及格", "有挂科")
=IF(OR(A2>=90, B2>=90), "有单科优秀", "")
=IF(NOT(ISBLANK(C2)), "已填写", "未填写")
\`\`\`

## 常见场景

| 场景 | 公式 |
|------|------|
| 分段评级 | IFS |
| 等值映射 | SWITCH |
| 多条件同时满足 | IF + AND |
| 任一条件满足 | IF + OR |
| 空值判断 | IF + ISBLANK |
| 错误处理 | IFERROR(value, fallback) |`,
    createdAt: '2025-03-05T00:00:00Z', updatedAt: '2025-03-05T00:00:00Z'
  },
  {
    id: 'ex006', category: 'excel', tags: ['pivot', 'analysis'],
    title: '数据透视表核心操作',
    content: `## 创建数据透视表

1. 选中数据区域 → 插入 → 数据透视表
2. 选择放置位置（新工作表 / 现有工作表）
3. 拖拽字段到 4 个区域

## 四个区域

| 区域 | 作用 | 示例 |
|------|------|------|
| 筛选器 | 全局筛选 | 年份筛选 |
| 行 | 行标签 | 产品名称 |
| 列 | 列标签 | 季度 |
| 值 | 计算指标 | 销售额求和 |

## 值字段设置

- **求和**：数值汇总
- **计数**：记录数
- **平均值**：均值
- **最大值/最小值**
- **值显示方式**：总计百分比、差异、环比等

## 常用技巧

1. **分组**：右键 → 组合（日期按月/季度；数值分段）
2. **切片器**：插入切片器做可视化筛选
3. **时间线**：插入时间线做日期范围筛选
4. **刷新**：数据更新后右键刷新
5. **GETPIVOTDATA**：公式引用透视表数据

## 布局优化
- 设计 → 报表布局 → 以表格形式显示
- 设计 → 不显示分类汇总
- 右键 → 数据透视表选项 → 布局 → 合并且居中`,
    createdAt: '2025-03-06T00:00:00Z', updatedAt: '2025-03-06T00:00:00Z'
  },
  {
    id: 'ex007', category: 'excel', tags: ['formatting', 'conditional'],
    title: '条件格式实用技巧',
    content: `## 常用条件格式

### 数据条 / 色阶 / 图标集
- 选中数值区域 → 开始 → 条件格式
- **数据条**：直观对比数值大小
- **色阶**：渐变色显示高低
- **图标集**：方向箭头、红绿灯

### 突出显示规则

\`\`\`
大于/小于/介于/等于/文本包含/日期发生
\`\`\`

## 公式驱动的条件格式

\`\`\`
-- 整行高亮（金额>1000的订单）
=$C2>1000
应用于: =$A$2:$F$100

-- 隔行变色
=MOD(ROW(), 2)=0

-- 标记重复值
=COUNTIF($A:$A, $A2)>1

-- 高亮周末日期
=WEEKDAY($A2, 2)>5

-- 标记即将到期（7天内）
=AND($B2-TODAY()<=7, $B2-TODAY()>=0)
\`\`\`

## 要点
- 注意相对引用和绝对引用（$）
- 公式基于**所选区域左上角单元格**编写
- 多个规则有优先级，可调整顺序`,
    createdAt: '2025-03-07T00:00:00Z', updatedAt: '2025-03-07T00:00:00Z'
  },
  {
    id: 'ex008', category: 'excel', tags: ['text', 'functions'],
    title: 'Excel 文本函数',
    content: `## 提取与拆分

\`\`\`
LEFT(A1, 4)         -- 从左取4个字符
RIGHT(A1, 3)        -- 从右取3个
MID(A1, 3, 5)       -- 从第3位取5个
TEXTBEFORE(A1, "-") -- 取分隔符前的部分 (365)
TEXTAFTER(A1, "-")  -- 取分隔符后的部分 (365)
TEXTSPLIT(A1, ",")  -- 按分隔符拆分成多列 (365)
\`\`\`

## 合并与格式化

\`\`\`
CONCAT(A1, "-", B1)         -- 合并
TEXTJOIN(",", TRUE, A1:C1)  -- 带分隔符合并，跳过空值
TEXT(A1, "yyyy-mm-dd")      -- 格式化日期
TEXT(A1, "#,##0.00")        -- 格式化数字
\`\`\`

## 查找与替换

\`\`\`
FIND("abc", A1)              -- 查找位置（区分大小写）
SEARCH("abc", A1)            -- 查找位置（不区分大小写）
SUBSTITUTE(A1, "old", "new") -- 替换文本
REPLACE(A1, 3, 5, "new")     -- 从第3位起替换5个字符
\`\`\`

## 其他

\`\`\`
LEN(A1)      -- 字符长度
TRIM(A1)     -- 去掉首尾空格及多余空格
UPPER/LOWER  -- 大小写
VALUE(A1)    -- 文本转数值
\`\`\``,
    createdAt: '2025-03-08T00:00:00Z', updatedAt: '2025-03-08T00:00:00Z'
  },
  {
    id: 'ex009', category: 'excel', tags: ['date', 'functions'],
    title: 'Excel 日期与时间函数',
    content: `## 基本日期函数

\`\`\`
TODAY()                    -- 今天日期
NOW()                      -- 当前日期时间
DATE(2024, 1, 15)          -- 构造日期
YEAR(A1)                   -- 提取年
MONTH(A1)                  -- 提取月
DAY(A1)                    -- 提取日
WEEKDAY(A1, 2)             -- 星期几（1=周一...7=周日）
WEEKNUM(A1)                -- 第几周
EOMONTH(A1, 0)             -- 当月最后一天
EOMONTH(A1, -1)+1          -- 当月第一天
\`\`\`

## 日期计算

\`\`\`
A2 - A1                    -- 间隔天数
DATEDIF(A1, A2, "D")       -- 间隔天数
DATEDIF(A1, A2, "M")       -- 间隔月数
DATEDIF(A1, A2, "Y")       -- 间隔年数
WORKDAY(A1, 10)            -- 10个工作日后
NETWORKDAYS(A1, A2)        -- 工作日天数
EDATE(A1, 3)               -- 3个月后
\`\`\`

## 常用场景

\`\`\`
-- 计算年龄
=DATEDIF(B2, TODAY(), "Y")

-- 判断是否周末
=IF(WEEKDAY(A2,2)>5, "周末", "工作日")

-- 本月剩余工作日
=NETWORKDAYS(TODAY(), EOMONTH(TODAY(), 0))
\`\`\``,
    createdAt: '2025-03-09T00:00:00Z', updatedAt: '2025-03-09T00:00:00Z'
  },
  {
    id: 'ex010', category: 'excel', tags: ['shortcuts', 'productivity'],
    title: 'Excel 高效快捷键',
    content: `## 最常用快捷键

| 快捷键 | 功能 |
|--------|------|
| Ctrl + T | 创建表 |
| Ctrl + Shift + L | 自动筛选 |
| Ctrl + ; | 插入今天日期 |
| Ctrl + D | 向下填充 |
| Ctrl + R | 向右填充 |
| Ctrl + Enter | 多单元格同时输入 |
| Alt + = | 自动求和 |
| F4 | 切换引用类型 ($) |
| F2 | 编辑单元格 |
| Ctrl + 1 | 格式设置 |
| Ctrl + Arrow | 跳到数据边缘 |
| Ctrl + Shift + Arrow | 选中到数据边缘 |
| Ctrl + Space | 选中整列 |
| Shift + Space | 选中整行 |
| Alt + ↓ | 下拉列表 |

## 数据透视表

| 快捷键 | 功能 |
|--------|------|
| Alt + N + V | 插入透视表 |
| Alt + F5 | 刷新 |

## 导航

| 快捷键 | 功能 |
|--------|------|
| Ctrl + PageUp/Down | 切换工作表 |
| Ctrl + Home | 回到 A1 |
| Ctrl + End | 到最后使用的单元格 |

## 选择
- **F5 → 定位条件**：选择常量/公式/空值/可见单元格
- **Ctrl + G**：同 F5 定位`,
    createdAt: '2025-03-10T00:00:00Z', updatedAt: '2025-03-10T00:00:00Z'
  },
  {
    id: 'ex011', category: 'excel', tags: ['array', 'dynamic'],
    title: 'Excel 动态数组公式（365）',
    content: `## 新特性

Excel 365 支持动态数组，一个公式可自动溢出到多个单元格。

## 核心函数

\`\`\`
=SORT(A2:A100)               -- 排序
=SORTBY(A2:B100, B2:B100, -1) -- 按 B 列降序排列
=FILTER(A2:B100, B2:B100>100) -- 筛选
=UNIQUE(A2:A100)              -- 去重
=SEQUENCE(10, 1, 1, 1)        -- 生成序列 1~10
=RANDARRAY(5, 2)              -- 5行2列随机数
\`\`\`

## 组合使用

\`\`\`
-- 筛选并排序
=SORT(FILTER(A2:B100, B2:B100>100), 2, -1)

-- 去重后排序
=SORT(UNIQUE(A2:A100))

-- 提取前三名
=INDEX(SORT(A2:B100, 2, -1), SEQUENCE(3), {1,2})
\`\`\`

## 引用溢出区域

\`\`\`
=A2#    -- 引用 A2 公式溢出的整个区域
\`\`\`

> 传统数组公式需要 Ctrl+Shift+Enter，365 无需三键。`,
    createdAt: '2025-03-11T00:00:00Z', updatedAt: '2025-03-11T00:00:00Z'
  },
  {
    id: 'ex012', category: 'excel', tags: ['chart', 'visualization'],
    title: 'Excel 图表类型与选择',
    content: `## 图表类型指南

| 图表 | 适用场景 | 示例 |
|------|---------|------|
| 柱状图 | 类别对比 | 各部门销售额对比 |
| 折线图 | 时间趋势 | 月度销售走势 |
| 饼图/环形图 | 占比（≤5类） | 市场份额 |
| 散点图 | 相关性 | 价格 vs 销量 |
| 面积图 | 量级+趋势 | 累计销售额 |
| 雷达图 | 多维对比 | 能力评估 |
| 瀑布图 | 增减变化 | 利润构成分解 |
| 组合图 | 双轴对比 | 销售额(柱)+增长率(线) |

## 图表美化

1. 删除不必要的元素（网格线、图例边框）
2. 数据标签直接标注，减少坐标轴负担
3. 颜色保持克制，强调色突出重点
4. 排序后再画图（降序柱状图更直观）
5. 适当使用误差线表示波动范围

## 动态图表

- 用**表格**（Ctrl+T）做数据源 → 自动扩展
- 结合**名称管理器** + OFFSET 实现动态范围
- 用**切片器**联动多个图表`,
    createdAt: '2025-03-12T00:00:00Z', updatedAt: '2025-03-12T00:00:00Z'
  },
  {
    id: 'ex013', category: 'excel', tags: ['functions', 'cheatsheet'],
    title: 'Excel 函数分类速查表',
    content: `## 按类别速查

### 查找与引用
| 函数 | 用途 |
|------|------|
| VLOOKUP | 垂直查找 |
| XLOOKUP | 万能查找 (365) |
| INDEX+MATCH | 矩阵查找 |
| INDIRECT | 间接引用 |
| OFFSET | 偏移引用 |

### 统计
| 函数 | 用途 |
|------|------|
| SUMIFS | 多条件求和 |
| COUNTIFS | 多条件计数 |
| AVERAGEIFS | 多条件平均 |
| MAXIFS / MINIFS | 条件最大/最小值 |
| SUBTOTAL | 可见单元格统计 |

### 逻辑
IF / IFS / SWITCH / AND / OR / NOT / IFERROR / IFNA

### 文本
LEFT / RIGHT / MID / CONCAT / TEXTJOIN / TEXT / FIND / SUBSTITUTE

### 日期
TODAY / NOW / YEAR / MONTH / DAY / DATEDIF / WORKDAY / EOMONTH

### 数学
SUM / PRODUCT / ROUND / ROUNDUP / ROUNDDOWN / MOD / ABS / RAND / RANDBETWEEN`,
    createdAt: '2025-03-13T00:00:00Z', updatedAt: '2025-03-13T00:00:00Z'
  },

  // ==================== SQL ====================
  {
    id: 'sq001', category: 'sql', tags: ['select', 'basics'],
    title: 'SQL SELECT 查询基础',
    content: `## 基本查询结构

\`\`\`sql
SELECT column1, column2
FROM table_name
WHERE condition
GROUP BY column1
HAVING aggregate_condition
ORDER BY column1 ASC/DESC
LIMIT 10;
\`\`\`

## 执行顺序（重要！）

\`\`\`
FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
\`\`\`

## 常用示例

\`\`\`sql
-- 去重
SELECT DISTINCT city FROM customers;

-- 别名
SELECT name AS 姓名, salary * 12 AS 年薪 FROM employees;

-- 排序
SELECT * FROM orders ORDER BY order_date DESC, amount DESC;

-- 分页
SELECT * FROM products LIMIT 20 OFFSET 40;  -- 第3页

-- 条件
SELECT * FROM users
WHERE status = 'active'
  AND created_at >= '2024-01-01'
  AND age BETWEEN 18 AND 65;
\`\`\`

## 常用条件运算符

| 运算符 | 说明 |
|--------|------|
| =, <>, != | 等于/不等于 |
| >, <, >=, <= | 大小比较 |
| BETWEEN | 范围 |
| IN (...) | 在列表中 |
| LIKE '%abc%' | 模糊匹配 |
| IS NULL / IS NOT NULL | 空值判断 |`,
    createdAt: '2025-04-01T00:00:00Z', updatedAt: '2025-04-01T00:00:00Z'
  },
  {
    id: 'sq002', category: 'sql', tags: ['join', 'basics'],
    title: 'SQL JOIN 类型详解',
    content: `## JOIN 类型图示

\`\`\`
INNER JOIN:     两表交集
LEFT JOIN:      左表全部 + 右表匹配
RIGHT JOIN:     右表全部 + 左表匹配
FULL JOIN:      两表并集
CROSS JOIN:     笛卡尔积
\`\`\`

## 语法示例

\`\`\`sql
-- INNER JOIN：有订单的客户
SELECT c.name, o.order_date, o.amount
FROM customers c
INNER JOIN orders o ON c.id = o.customer_id;

-- LEFT JOIN：所有客户（含未下单的）
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.name;

-- 多表 JOIN
SELECT o.id, c.name, p.product_name
FROM orders o
JOIN customers c ON o.customer_id = c.id
JOIN products p ON o.product_id = p.id;

-- 自连接
SELECT e1.name AS employee, e2.name AS manager
FROM employees e1
LEFT JOIN employees e2 ON e1.manager_id = e2.id;
\`\`\`

## JOIN 选择指南

| 需求 | JOIN 类型 |
|------|----------|
| 只保留匹配的 | INNER JOIN |
| 保留左表所有 | LEFT JOIN |
| 找出无匹配的 | LEFT JOIN + WHERE right.key IS NULL |
| 两表全部 | FULL JOIN |
| 所有组合 | CROSS JOIN |`,
    createdAt: '2025-04-02T00:00:00Z', updatedAt: '2025-04-02T00:00:00Z'
  },
  {
    id: 'sq003', category: 'sql', tags: ['window', 'row_number'],
    title: 'SQL 窗口函数：ROW_NUMBER / RANK',
    content: `## 语法

\`\`\`sql
ROW_NUMBER() OVER (PARTITION BY col1 ORDER BY col2)
\`\`\`

## ROW_NUMBER — 唯一行号

\`\`\`sql
-- 每个部门按薪资排名（不跳号）
SELECT name, department, salary,
  ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC) AS rn
FROM employees;
\`\`\`

## RANK / DENSE_RANK

\`\`\`sql
-- RANK：并列跳号（1,2,2,4,5...）
-- DENSE_RANK：并列不跳号（1,2,2,3,4...）
SELECT name, score,
  RANK() OVER (ORDER BY score DESC) AS rank,
  DENSE_RANK() OVER (ORDER BY score DESC) AS dense_rank,
  ROW_NUMBER() OVER (ORDER BY score DESC) AS rn
FROM students;
\`\`\`

## 常见场景

\`\`\`sql
-- 每组取 TOP 3
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
  FROM employees
) t WHERE rn <= 3;

-- 去重（保留最新的）
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
  FROM logs
) t WHERE rn = 1;
\`\`\`

## 对比
| 函数 | 并列处理 | 示例 |
|------|---------|------|
| ROW_NUMBER | 不并列 | 1,2,3,4 |
| RANK | 跳号 | 1,2,2,4 |
| DENSE_RANK | 不跳号 | 1,2,2,3 |`,
    createdAt: '2025-04-03T00:00:00Z', updatedAt: '2025-04-03T00:00:00Z'
  },
  {
    id: 'sq004', category: 'sql', tags: ['window', 'advanced'],
    title: 'SQL 窗口函数：LAG / LEAD / SUM OVER',
    content: `## LAG / LEAD — 前后行

\`\`\`sql
-- 环比：与前一天对比
SELECT date, sales,
  LAG(sales, 1) OVER (ORDER BY date) AS prev_day_sales,
  ROUND((sales - LAG(sales, 1) OVER (ORDER BY date)) * 100.0 /
    LAG(sales, 1) OVER (ORDER BY date), 2) AS change_pct
FROM daily_sales;

-- LEAD 看后一行
LEAD(sales, 1) OVER (ORDER BY date) AS next_day_sales
\`\`\`

## 累计和移动平均

\`\`\`sql
-- 累计求和
SELECT date, sales,
  SUM(sales) OVER (ORDER BY date) AS cumulative_sales
FROM daily_sales;

-- 移动平均（7日）
SELECT date, sales,
  AVG(sales) OVER (ORDER BY date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS ma_7
FROM daily_sales;

-- 分组累计
SELECT department, month, salary,
  SUM(salary) OVER (PARTITION BY department ORDER BY month) AS dept_cumulative
FROM payroll;
\`\`\`

## 窗口框架 (Frame)

\`\`\`sql
ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW  -- 累计
ROWS BETWEEN 3 PRECEDING AND 3 FOLLOWING           -- 前后3行
RANGE BETWEEN INTERVAL '7' DAY PRECEDING AND CURRENT ROW
\`\`\``,
    createdAt: '2025-04-04T00:00:00Z', updatedAt: '2025-04-04T00:00:00Z'
  },
  {
    id: 'sq005', category: 'sql', tags: ['cte', 'advanced'],
    title: 'CTE 公共表表达式',
    content: `## 基本语法

\`\`\`sql
WITH cte_name AS (
  SELECT ...
  FROM ...
)
SELECT * FROM cte_name;
\`\`\`

## 为什么用 CTE？
- 可读性远优于嵌套子查询
- 同一结果集可多次引用
- 支持递归查询

## 示例：替代子查询

\`\`\`sql
WITH dept_stats AS (
  SELECT department, AVG(salary) AS avg_sal, COUNT(*) AS cnt
  FROM employees
  GROUP BY department
)
SELECT e.name, e.salary, d.avg_sal
FROM employees e
JOIN dept_stats d ON e.department = d.department
WHERE e.salary > d.avg_sal;
\`\`\`

## 多个 CTE

\`\`\`sql
WITH
  monthly_sales AS (
    SELECT DATE_TRUNC('month', order_date) AS mon, SUM(amount) AS total
    FROM orders GROUP BY 1
  ),
  with_growth AS (
    SELECT mon, total,
      LAG(total) OVER (ORDER BY mon) AS prev_total
    FROM monthly_sales
  )
SELECT mon, total,
  ROUND((total - prev_total) * 100.0 / prev_total, 2) AS growth_pct
FROM with_growth;
\`\`\`

## 递归 CTE

\`\`\`sql
WITH RECURSIVE nums AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 100
)
SELECT * FROM nums;
\`\`\``,
    createdAt: '2025-04-05T00:00:00Z', updatedAt: '2025-04-05T00:00:00Z'
  },
  {
    id: 'sq006', category: 'sql', tags: ['subquery', 'basics'],
    title: 'SQL 子查询',
    content: `## 标量子查询（返回单值）

\`\`\`sql
SELECT name, salary,
  (SELECT AVG(salary) FROM employees) AS company_avg
FROM employees;
\`\`\`

## 行子查询

\`\`\`sql
SELECT * FROM employees
WHERE (department, salary) IN (
  SELECT department, MAX(salary) FROM employees GROUP BY department
);
\`\`\`

## 表子查询

\`\`\`sql
-- FROM 子句
SELECT dept, avg_sal
FROM (SELECT department AS dept, AVG(salary) AS avg_sal FROM employees GROUP BY 1) t
WHERE avg_sal > 10000;

-- IN / NOT IN
SELECT * FROM customers WHERE id NOT IN (SELECT DISTINCT customer_id FROM orders);
\`\`\`

## EXISTS / NOT EXISTS

\`\`\`sql
-- 有订单的客户（比 IN 效率高）
SELECT * FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

-- 没有订单的客户
SELECT * FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
\`\`\`

## 子查询 vs CTE

| 场景 | 推荐 |
|------|------|
| 简单条件 | 子查询 |
| 多处引用 | CTE |
| 递归 | CTE |
| 复杂多层 | CTE |
| 关联子查询 | EXISTS |
| IN 列表 | 子查询 |`,
    createdAt: '2025-04-06T00:00:00Z', updatedAt: '2025-04-06T00:00:00Z'
  },
  {
    id: 'sq007', category: 'sql', tags: ['groupby', 'aggregate'],
    title: 'GROUP BY 与 HAVING',
    content: `## 基本分组

\`\`\`sql
SELECT department, COUNT(*) AS cnt, AVG(salary) AS avg_sal
FROM employees
WHERE status = 'active'
GROUP BY department
HAVING COUNT(*) >= 5
ORDER BY avg_sal DESC;
\`\`\`

## 常用聚合函数

| 函数 | 用途 |
|------|------|
| COUNT(*) | 行数 |
| COUNT(DISTINCT col) | 去重计数 |
| SUM | 求和 |
| AVG | 均值 |
| MIN / MAX | 最小/最大值 |
| STRING_AGG | 字符串拼接 |

## 高级分组

\`\`\`sql
-- 多维度分组
SELECT department, gender, COUNT(*), AVG(salary)
FROM employees
GROUP BY department, gender;

-- GROUPING SETS：指定组合
SELECT department, job_level, SUM(salary)
FROM employees
GROUP BY GROUPING SETS(
  (department, job_level),
  (department),
  ()
);

-- ROLLUP：层级汇总
SELECT department, job_level, SUM(salary)
FROM employees
GROUP BY ROLLUP(department, job_level);
-- 结果包含：部门+职级、部门小计、总计

-- CUBE：所有组合
GROUP BY CUBE(department, job_level);
\`\`\`

## WHERE vs HAVING
- **WHERE**：分组前筛选行，不能用聚合函数
- **HAVING**：分组后筛选组，可以用聚合函数`,
    createdAt: '2025-04-07T00:00:00Z', updatedAt: '2025-04-07T00:00:00Z'
  },
  {
    id: 'sq008', category: 'sql', tags: ['index', 'performance'],
    title: 'SQL 索引优化',
    content: `## 索引类型

| 类型 | 说明 |
|------|------|
| B-Tree | 默认，适合 =, >, <, BETWEEN, LIKE 'abc%' |
| Hash | 仅等值查询，不适合范围 |
| 复合索引 | 多列组合，遵循最左前缀 |
| 唯一索引 | 保证唯一性 |
| 全文索引 | 文本搜索 |

## 创建索引

\`\`\`sql
CREATE INDEX idx_dept_date ON employees(department, hire_date);
CREATE UNIQUE INDEX idx_email ON users(email);
\`\`\`

## 最左前缀原则

\`\`\`sql
-- 索引 (a, b, c)
WHERE a = 1              -- ✓ 使用索引
WHERE a = 1 AND b = 2    -- ✓ 使用索引
WHERE b = 2              -- ✗ 不走索引
WHERE a = 1 AND c = 3    -- ✓ 只用 a，c 不走
\`\`\`

## 索引优化建议

1. **WHERE / JOIN / ORDER BY 的列**加索引
2. **高选择性的列**优先（重复值少）
3. 避免在索引列上使用函数：\`WHERE DATE(created) = '2024-01-01'\` 不走索引
4. 用 \`EXPLAIN\` 查看执行计划
5. 不要过度索引：索引会拖慢 INSERT/UPDATE

## EXPLAIN 分析

\`\`\`sql
EXPLAIN SELECT * FROM orders WHERE customer_id = 123;
-- 关注：type (ALL=全表扫描), key (使用的索引), rows (扫描行数)
\`\`\``,
    createdAt: '2025-04-08T00:00:00Z', updatedAt: '2025-04-08T00:00:00Z'
  },
  {
    id: 'sq009', category: 'sql', tags: ['case', 'logic'],
    title: 'SQL CASE WHEN 条件表达式',
    content: `## 基本语法

\`\`\`sql
CASE
  WHEN condition1 THEN result1
  WHEN condition2 THEN result2
  ELSE default_result
END
\`\`\`

## 常见用法

\`\`\`sql
-- 1. SELECT 中做分类
SELECT name, salary,
  CASE
    WHEN salary < 5000 THEN '低'
    WHEN salary < 15000 THEN '中'
    ELSE '高'
  END AS salary_level
FROM employees;

-- 2. 在 GROUP BY 中分段统计
SELECT
  CASE
    WHEN age < 30 THEN '青年'
    WHEN age < 50 THEN '中年'
    ELSE '老年'
  END AS age_group,
  COUNT(*) AS cnt
FROM users
GROUP BY 1;

-- 3. 在聚合中做条件统计
SELECT department,
  COUNT(CASE WHEN gender = 'M' THEN 1 END) AS male_count,
  COUNT(CASE WHEN gender = 'F' THEN 1 END) AS female_count
FROM employees
GROUP BY department;

-- 4. 在 ORDER BY 中自定义排序
SELECT * FROM tasks
ORDER BY
  CASE status
    WHEN 'urgent' THEN 1
    WHEN 'normal' THEN 2
    ELSE 3
  END;
\`\`\`

## 简写形式

\`\`\`sql
CASE column
  WHEN value1 THEN result1
  WHEN value2 THEN result2
  ELSE default_result
END
\`\`\``,
    createdAt: '2025-04-09T00:00:00Z', updatedAt: '2025-04-09T00:00:00Z'
  },
  {
    id: 'sq010', category: 'sql', tags: ['set', 'union'],
    title: 'SQL UNION / INTERSECT / EXCEPT',
    content: `## UNION — 合并结果集

\`\`\`sql
-- UNION：去重合并
SELECT name, email FROM customers
UNION
SELECT name, email FROM suppliers;

-- UNION ALL：不去重（更快）
SELECT name, email FROM customers
UNION ALL
SELECT name, email FROM suppliers;
\`\`\`

## INTERSECT — 交集

\`\`\`sql
-- 同时在两个表中的记录
SELECT customer_id FROM orders_2023
INTERSECT
SELECT customer_id FROM orders_2024;
\`\`\`

## EXCEPT — 差集

\`\`\`sql
-- 在第一个表但不在第二个表
SELECT customer_id FROM all_customers
EXCEPT
SELECT customer_id FROM active_customers;
\`\`\`

## 规则
1. 各 SELECT 的**列数必须相同**
2. 对应列的数据类型兼容
3. ORDER BY 只能放在最后
4. 列名以第一个 SELECT 为准

## UNION vs JOIN

| 操作 | 效果 |
|------|------|
| UNION | 行合并（纵向堆叠） |
| JOIN | 列合并（横向关联） |
| UNION ALL | 行合并 + 保留重复 |
| INTERSECT | 取共同行 |
| EXCEPT | 取差集行 |`,
    createdAt: '2025-04-10T00:00:00Z', updatedAt: '2025-04-10T00:00:00Z'
  },
  {
    id: 'sq011', category: 'sql', tags: ['string', 'functions'],
    title: 'SQL 字符串函数',
    content: `## 常用字符串函数

\`\`\`sql
-- 拼接
CONCAT(first_name, ' ', last_name) AS full_name
-- PostgreSQL: first_name || ' ' || last_name

-- 长度
LENGTH(name) / CHAR_LENGTH(name)

-- 大小写
UPPER(email) / LOWER(email)

-- 截取
SUBSTRING(name FROM 1 FOR 5)   -- 标准 SQL
SUBSTR(name, 1, 5)              -- Oracle/MySQL
LEFT(name, 5) / RIGHT(name, 3)  -- 部分数据库

-- 替换
REPLACE(description, 'old', 'new')

-- 去除空格
TRIM(name) / LTRIM(name) / RTRIM(name)

-- 查找位置
POSITION('@' IN email)          -- 标准，返回位置
INSTR(email, '@')               -- Oracle/MySQL
CHARINDEX('@', email)           -- SQL Server

-- 分割（各数据库不同）
SPLIT_PART(path, '/', 3)        -- PostgreSQL
SUBSTRING_INDEX(path, ',', 2)   -- MySQL
\`\`\`

## 模糊匹配

\`\`\`sql
WHERE name LIKE '张%'          -- 以"张"开头
WHERE email LIKE '%@gmail.com' -- Gmail 邮箱
WHERE phone LIKE '1__-____'    -- _ 匹配单字符
WHERE name SIMILAR TO '(张|李)%' -- PostgreSQL 正则
\`\`\``,
    createdAt: '2025-04-11T00:00:00Z', updatedAt: '2025-04-11T00:00:00Z'
  },
  {
    id: 'sq012', category: 'sql', tags: ['date', 'functions'],
    title: 'SQL 日期函数',
    content: `## 获取当前时间

\`\`\`sql
CURRENT_DATE        -- 今天日期
CURRENT_TIMESTAMP   -- 当前时间戳
NOW()               -- MySQL/PostgreSQL
GETDATE()           -- SQL Server
SYSDATE             -- Oracle
\`\`\`

## 日期运算

\`\`\`sql
-- 加减天数
DATE '2024-01-01' + INTERVAL '7' DAY       -- 标准
DATEADD(DAY, 7, '2024-01-01')              -- SQL Server
DATE_ADD('2024-01-01', INTERVAL 7 DAY)     -- MySQL

-- 日期差
DATEDIFF('day', date1, date2)              -- SQL Server
DATEDIFF(date1, date2)                     -- MySQL（返回天数）
date2 - date1                              -- PostgreSQL（返回天数）

-- 截断
DATE_TRUNC('month', order_date)            -- PostgreSQL（月初）
DATE_FORMAT(date, '%Y-%m-01')              -- MySQL
DATETRUNC(MONTH, date)                     -- SQL Server (2022+)
\`\`\`

## 提取日期部分

\`\`\`sql
EXTRACT(YEAR FROM order_date)              -- 标准
YEAR(order_date) / MONTH(order_date)       -- MySQL
DATE_PART('year', order_date)              -- PostgreSQL
DATEPART(YEAR, order_date)                 -- SQL Server
\`\`\`

## 常用场景

\`\`\`sql
-- 最近30天
WHERE order_date >= CURRENT_DATE - INTERVAL '30' DAY

-- 当月数据
WHERE DATE_TRUNC('month', order_date) = DATE_TRUNC('month', CURRENT_DATE)

-- 按周统计
SELECT DATE_TRUNC('week', order_date) AS week, SUM(amount)
FROM orders GROUP BY 1;
\`\`\``,
    createdAt: '2025-04-12T00:00:00Z', updatedAt: '2025-04-12T00:00:00Z'
  },

  // ==================== 综合 ====================
  {
    id: 'gen001', category: 'sql', tags: ['cheatsheet', 'reference'],
    title: 'SQL 常用查询速查表',
    content: `## 查询模板速查

### 基础查询
\`\`\`sql
SELECT DISTINCT col1, col2 FROM t WHERE cond ORDER BY col LIMIT 10;
\`\`\`

### 分组聚合
\`\`\`sql
SELECT dept, COUNT(*) cnt, AVG(sal) avg_s
FROM emp WHERE status='active'
GROUP BY dept HAVING COUNT(*)>5 ORDER BY avg_s DESC;
\`\`\`

### JOIN
\`\`\`sql
SELECT * FROM orders o
JOIN customers c ON o.cust_id=c.id
LEFT JOIN products p ON o.prod_id=p.id;
\`\`\`

### 窗口函数
\`\`\`sql
SELECT *, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY sal DESC) rn
FROM emp;
\`\`\`

### CTE
\`\`\`sql
WITH stats AS (SELECT dept, AVG(sal) a FROM emp GROUP BY dept)
SELECT e.* FROM emp e JOIN stats s ON e.dept=s.dept WHERE e.sal>s.a;
\`\`\`

### INSERT / UPDATE / DELETE
\`\`\`sql
INSERT INTO t (a, b) VALUES (1, 2);
UPDATE t SET a=3 WHERE id=1;
DELETE FROM t WHERE id=1;
\`\`\`

### DDL
\`\`\`sql
CREATE TABLE t (id INT PRIMARY KEY, name VARCHAR(100));
ALTER TABLE t ADD COLUMN email VARCHAR(200);
CREATE INDEX idx_name ON t(name);
\`\`\``,
    createdAt: '2025-05-01T00:00:00Z', updatedAt: '2025-05-01T00:00:00Z'
  }
];
