<!--
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 京选商城 · 接口文档

> 项目前端通过 `supabase-js` 调用 Supabase REST / RPC / Auth 接口，均为 JSON 交互；统一封装为 `{ code, message, data }`，`code = 0` 表示成功。
> 所有请求结果和错误信息都会输出到浏览器控制台（`console.log` / `console.error`）。
> 数据库：`https://kebnbqxycattexsntrxf.supabase.co`

## 通用说明

| 项目 | 说明 |
| --- | --- |
| 鉴权 | 公开接口使用项目 publishable key；登录后请求自动携带用户 access token |
| 数据权限 | 由 Postgres RLS 控制，游客仅能读取上架商品与分类 |
| 分页 | 通过 `limit` + `offset` 或 `range` 实现，默认每页 12–15 条 |
| 错误结构 | HTTP 4xx/5xx + JSON `{ "code","message","details","hint" }`，前端捕获后 `console.error` 并 Toast 提示 |

---

## 1. 分类

### 1.1 获取全部分类（含一二级）

- 方法：`GET`
- 路径：`/rest/v1/wang_category?select=*&order=wang_sort.asc`
- 参数：无
- 响应示例：

```json
[
  { "wang_id": 1, "wang_name": "数码产品", "wang_parent_id": null, "wang_level": 1, "wang_sort": 1, "wang_icon": "bi-phone" },
  { "wang_id": 9, "wang_name": "手机通讯", "wang_parent_id": 1, "wang_level": 2, "wang_sort": 1, "wang_icon": "bi-phone" }
]
```

---

## 2. 商品

### 2.1 商品列表 / 分类筛选 / 排序 / 分页

- 方法：`GET`
- 路径：`/rest/v1/wang_goods?select=*,wang_category(wang_name,wang_parent_id)&wang_status=eq.on&order=wang_id.desc&limit=12&offset=0`
- 常用参数：

| 参数 | 示例 | 说明 |
| --- | --- | --- |
| `wang_category_id` | `eq.9` | 按分类筛选 |
| `wang_category_id` | `in.(9,10,11)` | 一级分类聚合筛选 |
| `wang_title` | `ilike.*耳机*` | 标题模糊搜索 |
| `wang_price` | `gte.100&wang_price=lte.499` | 价格区间 |
| `wang_is_hot` | `eq.true` | 热销 |
| `order` | `wang_price.asc` / `wang_sales.desc` | 排序 |
| `limit` / `offset` | `12` / `24` | 分页 |

- 响应示例：

```json
[
  {
    "wang_id": 3,
    "wang_title": "无线降噪蓝牙耳机 入耳式 长续航",
    "wang_price": "399.00",
    "wang_stock": 860,
    "wang_sales": 3260,
    "wang_cover": "images/goods/g03.jpg",
    "wang_category": { "wang_name": "影音娱乐", "wang_parent_id": 1 }
  }
]
```

### 2.2 商品详情

- 方法：`GET`
- 路径：`/rest/v1/wang_goods?select=*,wang_category(*)&wang_id=eq.{id}`
- 响应：单条商品对象，包含图集 `wang_images`、描述、标签等。

### 2.3 相关推荐

- 方法：`GET`
- 路径：`/rest/v1/wang_goods?select=*&wang_status=eq.on&wang_category_id=eq.{cid}&wang_id=neq.{id}&limit=4`

---

## 3. 购物车（需登录）

### 3.1 购物车列表

- 方法：`GET`
- 路径：`/rest/v1/wang_cart?select=*,wang_goods(*)&wang_user_id=eq.{profile.wang_id}&order=wang_created_at.desc`

### 3.2 加入购物车

- 方法：`POST`
- 路径：`/rest/v1/wang_cart`
- 请求体：

```json
{ "wang_user_id": 2, "wang_goods_id": 3, "wang_quantity": 1 }
```

- 说明：表上有 `(wang_user_id, wang_goods_id)` 唯一约束；前端先查询，已存在则改为数量累加。

### 3.3 修改数量 / 勾选

- 方法：`PATCH`
- 路径：`/rest/v1/wang_cart?wang_id=eq.{id}`
- 请求体：`{ "wang_quantity": 2 }` 或 `{ "wang_checked": false }`

### 3.4 删除购物车项

- 方法：`DELETE`
- 路径：`/rest/v1/wang_cart?wang_id=eq.{id}`

---

## 4. 收藏（需登录）

| 操作 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 收藏列表 | GET | `/rest/v1/wang_favorite?select=*,wang_goods(*)&wang_user_id=eq.{uid}` | 联表返回商品 |
| 是否已收藏 | GET | `/rest/v1/wang_favorite?select=wang_id&wang_user_id=eq.{uid}&wang_goods_id=eq.{gid}` | 单条判断 |
| 添加收藏 | POST | `/rest/v1/wang_favorite` | `{ wang_user_id, wang_goods_id }` |
| 取消收藏 | DELETE | `/rest/v1/wang_favorite?wang_id=eq.{id}` | — |

---

## 5. 登录 / 注册（Supabase Auth）

### 5.1 注册

- 方法：`POST`
- 路径：`/auth/v1/signup`
- 请求体：

```json
{ "email": "user@example.com", "password": "123456", "data": { "nickname": "小王" } }
```

- 说明：项目已开启邮箱免验证（Auto Confirm），注册成功直接返回 session；数据库触发器自动创建 `wang_profile` 记录。

### 5.2 登录

- 方法：`POST`
- 路径：`/auth/v1/token?grant_type=password`
- 请求体：`{ "email": "user@example.com", "password": "123456" }`
- 响应：`access_token`、`refresh_token`、`user`；supabase-js 会自动持久化会话。

### 5.3 退出登录

- 方法：`POST`
- 路径：`/auth/v1/logout`

---

## 6. 用户资料

| 操作 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 查询本人资料 | GET | `/rest/v1/wang_profile?select=*&wang_auth_id=eq.{auth.uid}` | RLS 仅返回本人或管理员 |
| 修改本人资料 | PATCH | `/rest/v1/wang_profile?wang_id=eq.{id}` | 昵称、手机号 |
| 管理员查询全部 | GET | `/rest/v1/wang_profile?select=*&order=wang_id.asc` | 需管理员角色 |
| 管理员修改角色 | PATCH | `/rest/v1/wang_profile?wang_id=eq.{id}` | `{ "wang_role": "admin" }` |
| 管理员删除资料 | DELETE | `/rest/v1/wang_profile?wang_id=eq.{id}` | — |

---

## 7. 后台统计 RPC

- 方法：`POST`
- 路径：`/rest/v1/rpc/wang_admin_stats`
- 请求体：`{}`
- 响应示例：

```json
{
  "totals": { "goods": 20, "categories": 20, "users": 20, "carts": 20, "favorites": 20, "stock": 8136, "sales": 36552 },
  "categories": [{ "name": "数码产品", "value": 4 }],
  "recent": [{ "date": "11-27", "value": 1 }],
  "price": [{ "name": "0-99 元", "value": 2 }],
  "hot": [{ "name": "每日坚果礼盒 750g 30 包", "value": 5210 }]
}
```

---

## 8. AI 客服

- 方法：`POST`
- 地址：OpenAI 兼容接口（SSE 流式），前端按 `data: {...}` 逐块解析
- 请求体：

```json
{
  "model": "openai",
  "stream": true,
  "messages": [
    { "role": "system", "content": "商城规则 + 检索到的商品上下文" },
    { "role": "user", "content": "推荐一款降噪耳机" }
  ]
}
```

- 响应（SSE 片段）：

```
data: {"choices":[{"delta":{"content":"推荐"}}]}
data: {"choices":[{"delta":{"content":" **漫步者**"}}]}
data: [DONE]
```

- 前端处理：
  1. 先按关键词检索 `wang_goods`，把商品标题/价格/库存注入系统提示词（检索增强）。
  2. 流式渲染回答，完成后在气泡下方展示可加购的商品卡片。
  3. 接口超时或异常时自动切换本地 FAQ（运费、退货、优惠、发票）并返回商品卡片。

---

## 9. 后台增删改查（需管理员）

| 实体 | 新增 | 修改 | 删除 |
| --- | --- | --- | --- |
| 商品 | `POST /rest/v1/wang_goods` | `PATCH /rest/v1/wang_goods?wang_id=eq.{id}` | `DELETE /rest/v1/wang_goods?wang_id=eq.{id}` |
| 分类 | `POST /rest/v1/wang_category` | `PATCH /rest/v1/wang_category?wang_id=eq.{id}` | `DELETE /rest/v1/wang_category?wang_id=eq.{id}` |
| 用户 | `POST /rest/v1/wang_profile` | `PATCH /rest/v1/wang_profile?wang_id=eq.{id}` | `DELETE /rest/v1/wang_profile?wang_id=eq.{id}` |

> 以上写操作在数据库层由 RLS 策略 `wang_*_write` / `wang_profile_admin` 校验 `wang_is_admin()`，非管理员请求会返回 403 或空结果。

---

## 10. 错误码约定

| code | 含义 | 前端处理 |
| --- | --- | --- |
| 0 | 成功 | 正常渲染 |
| 400 | 参数错误（如注册邮箱格式） | 表单下方红字提示 |
| 401 | 未登录 / token 失效 | 跳转登录页并携带 redirect |
| 403 | 无权限（RLS 拒绝） | Toast 提示无权限 |
| 500 | 数据库或网络错误 | Toast 提示 + 控制台输出详情 |
