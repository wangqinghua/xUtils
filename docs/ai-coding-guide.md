# 使用 AI 编码代理时的信息提供指南

> 本文回答一个常见问题：**在使用 AI 工具 / 编码代理为仓库 `wangqinghua/xUtils`（或任何项目）生成或修改代码时，是否需要把所有文件内容手动粘贴给 AI？**
>
> 简短答案：**不需要——但两种场景下所需提供的最小信息集不同。**

---

## 场景一：编码代理可自行访问仓库（推荐工作流）

当你使用 GitHub Copilot Coding Agent、Cursor、Devin 等**具备仓库浏览能力**的工具时，代理可以自主读取任意文件、搜索代码、查阅历史提交，因此**你不需要手动粘贴文件内容**。

### 你只需提供的最小信息清单

| # | 信息项 | 示例 |
|---|-------|------|
| 1 | **目标仓库 + 分支** | `wangqinghua/xUtils`，分支 `master` |
| 2 | **期望改动的简要描述** | "补齐 Orders 列表页和 OrderCard 组件" |
| 3 | **涉及的页面 / 路径（可选，帮助缩小搜索范围）** | `miniprogram/pages/orders/`、`miniprogram/components/OrderCard/` |
| 4 | **业务约束或设计规范（可选）** | "只用 TDesign 组件，不引入新依赖；金额以分存储，显示时调 `utils/money.ts`" |
| 5 | **错误日志 / 截图（如有）** | 编译报错截图、运行时异常日志 |

**不需要提供的内容：**

- 已存在文件的完整内容（代理会自行阅读）
- `app.json` 的所有路由（代理会解析）
- 所有类型定义、接口声明（代理会从 `types/dto.ts` 直接读取）

### 示例

**❌ 冗余做法（不必要）**

> "帮我补 Orders 页，以下是所有相关文件：
> `app.json` 全文 + `utils/nav.ts` 全文 + `types/dto.ts` 全文 + `services/order.ts` 全文……"

**✅ 推荐做法（最小信息）**

> "仓库 `wangqinghua/xUtils`，`master` 分支。请在 `miniprogram/pages/orders/` 下新增订单列表页，并新增 `miniprogram/components/OrderCard/` 组件。OrderCard 需要展示订单状态、金额，支持'去支付'和'取消'按钮（仅对相应状态显示），点击跳转到 `pages/order-detail`。遵循已有 TDesign 组件风格，金额用 `utils/money.ts` 格式化。"

---

## 场景二：纯聊天 AI 无法访问仓库

当你在聊天界面（如 ChatGPT 网页版、Claude.ai）向 AI 请求代码片段，**AI 完全无法看到仓库**，这时需要主动提供上下文。

### 你需要提供的最小信息清单

| # | 信息项 | 为什么需要 | 示例 |
|---|-------|----------|------|
| 1 | **期望改动的描述** | 告诉 AI 要做什么 | "新增 Orders 列表页和 OrderCard 组件" |
| 2 | **`app.json` 中的 `pages` / `subPackages` 配置** | AI 需要知道分包结构、已有路由，才能添加正确路径 | 见下方代码块 |
| 3 | **相关路由工具（`utils/nav.ts`）** | AI 需要用正确的跳转函数，而不是直接调 `wx.navigateTo` | 完整文件内容 |
| 4 | **相关类型定义（`types/dto.ts` 中 `Order`、`OrderItem` 等）** | AI 需要知道数据结构，才能写出正确的属性访问 | 相关接口定义 |
| 5 | **现有同类页面或组件的一个示例（可选但强烈推荐）** | 帮助 AI 遵循已有代码风格 | `pages/order-detail/index.ts` 内容 |
| 6 | **使用的 UI 库及版本（如 TDesign）** | 确保组件名称、属性名正确 | "tdesign-miniprogram v1.x，使用 `td-cell`、`td-button` 等" |

**通常不需要提供的内容：**

- 与改动无关的页面（如 `pages/profile`、`pages/home`）
- 与改动无关的 `utils/` 文件（如 `utils/upload.ts`）
- 第三方库的源码

### 示例：提供给纯聊天 AI 的最小上下文

**改动目标：** 新增 Orders 列表页和 OrderCard 组件（对应本项目小程序原型）

**需粘贴的内容：**

1. `app.json`（仅分包 / 路由部分）

```jsonc
// app.json（仅 pages/subPackages 部分，展示新增 orders/index 前后的状态）
// 修改前：pages 数组中不含 orders/index
// 修改后（需要 AI 帮你添加的目标状态）：
{
  "pages": ["pages/home/index", "pages/cart/index"],
  "subPackages": [
    {
      "root": "pages/order",
      // 在此数组末尾添加 "orders/index"（新增的 Orders 列表页）
      "pages": ["index", "detail/index", "orders/index"]
    }
  ],
  "tabBar": { "list": [/* ... */] }
}
```

2. `utils/nav.ts`（完整文件，约 50 行）

```ts
// utils/nav.ts — 完整内容
export const Routes = { /* ... */ };
export function navTo(path: string, params?: Record<string, string>) { /* ... */ }
export function switchTab(path: string) { /* ... */ }
```

3. `types/dto.ts` 中与订单相关的接口

```ts
// types/dto.ts（仅 Order / OrderItem 相关）
export type OrderStatus = 'PENDING_PAY' | 'PAID' | 'SHIPPED' | 'DONE' | 'CANCELLED';

export interface Order {
  order_id: string;
  status: OrderStatus;
  status_label: string;
  items: OrderItem[];
  total_amount_fen: number;
  created_at: string;
}

export interface OrderItem {
  name: string;
  sku_name: string;
  qty: number;
  price_fen: number;
}
```

4. 一句说明：

> "金额统一用 `utils/money.ts` 的 `formatFen(fen)` 函数格式化，结果是字符串如 `'12.50'`。"

---

## 两种场景对比总览

| | 代理可访问仓库 | 纯聊天 AI |
|---|---|---|
| 是否需要粘贴文件 | ❌ 不需要 | ✅ 需要提供相关文件 |
| 需要提供什么 | 仓库 + 分支 + 期望改动描述 | 改动描述 + `app.json` 路由 + `nav.ts` + 相关 DTO + 风格示例 |
| 适合场景 | 完整功能开发、多文件联动改动 | 快速问一个片段、学习写法、生成模板 |
| 典型工具 | GitHub Copilot Coding Agent、Cursor Agent、Devin | ChatGPT 网页版、Claude.ai（无插件）|

---

## 本项目具体示例：Orders 列表页 + OrderCard 组件

下面说明在本小程序原型项目中，两种场景下分别怎么操作。

### 使用代理（可访问仓库）直接改动

只需告诉代理：

```
仓库：wangqinghua/xUtils，分支 master
任务：
1. 新建 miniprogram/components/OrderCard/（index.ts/wxml/wxss/json）
   - 展示订单号、状态标签、金额、商品列表（简略）
   - 状态为 PENDING_PAY 时显示"去支付"按钮，触发 payTap 事件
   - 状态为 PENDING_PAY 或 PAID 时显示"取消"按钮，触发 cancelTap 事件
   - 点击卡片跳转到 pages/order-detail（用 utils/nav.ts 中的 navTo）
2. 新建 miniprogram/pages/orders/（index.ts/wxml/wxss/json）
   - 列表展示，下拉刷新
   - 复用 OrderCard 组件
   - 按 tab 筛选状态（全部 / 待付款 / 已完成）
   - 空态使用 td-empty
3. 在 `app.json` 中注册新路由（在对应分包的 `pages` 数组末尾追加 `"orders/index"`）
代码风格：只用 TDesign 组件，金额调 utils/money.ts 的 formatFen。
```

代理会自行阅读 `app.json`、`utils/nav.ts`、`types/dto.ts`、`services/order.ts` 以及已有页面（如 `pages/order-detail`）来保证一致性，**你无需粘贴任何文件**。

### 在纯聊天 AI 中生成代码片段

除了上述改动描述，还需额外粘贴：

1. `app.json` 的 `pages` / `subPackages` 字段
2. `utils/nav.ts` 全文
3. `types/dto.ts` 中的 `Order`、`OrderItem`、`OrderStatus` 定义
4. （推荐）`pages/order-detail/index.ts` 的前 80 行，让 AI 知道页面骨架风格

这样 AI 才能生成：
- 正确的 `Routes.orders` 路径引用
- 正确的 DTO 属性（`order.status`、`order.total_amount_fen` 等）
- 与已有页面风格一致的 `Page({...})` 结构

---

## 总结

| 场景 | 核心原则 |
|------|---------|
| 代理可访问仓库 | 给目标 + 描述，代理自行读文件；**不要粘贴所有文件** |
| 纯聊天 AI | 给 AI 它"看不见"的部分：路由结构、类型定义、关键工具函数、风格示例 |

> **最重要的一条：不要为了"保险"而把整个项目粘贴给 AI——这反而会超出上下文窗口，导致 AI 遗漏关键信息或生成质量下降。提供精准的最小信息集，效果更好。**
