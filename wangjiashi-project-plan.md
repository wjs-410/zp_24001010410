<!--
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 京东风格商城网站 · 项目规划与需求分析

> 文档性质：项目规划文档（需求分析 + 页面/数据/接口设计 + 一周排期）
> 项目周期：2026-12-03（周四）～ 2026-12-09（周三），共 7 天
> 技术路线：PC 端 + Supabase（路径 B），原生 HTML5 / CSS3 / ES6+，禁止 Vue、React、jQuery、Bootstrap 与 CDN

---

## 1. 项目概述

| 项目 | 内容 |
| --- | --- |
| 项目名称 | 京选商城（京东风格购物网站） |
| 选题方式 | 模仿京东商城，至少首页做高精度还原，其余页面按同一设计语言原创实现 |
| 页面相似度路径 | 还原路径（保存京东首页参考截图，报告中说明还原范围） |
| 端 | PC 端，主适配 1440px，兼容 1280px / 1920px |
| 后端 | Supabase（Auth + Postgres + RLS + RPC + Edge Functions） |
| 前台页面 | 10 页（首页、商品列表、商品详情、搜索、分类、购物车、收藏、登录、注册、个人中心） |
| 后台页面 | 登录 + 仪表盘 + 商品 / 分类 / 用户管理（购物车查看为可选项） |
| 核心亮点 | 京东风格高保真首页、真实数据库驱动、完整购物链路、ECharts 仪表盘、流式多轮 AI 客服 |

### 1.1 建设目标

1. 完成一套风格统一、结构完整的京东风格商城前台，覆盖「浏览 → 搜索 → 详情 → 加购 → 收藏 → 登录 → 个人中心」完整链路。
2. 以 Supabase 真实数据库与 REST/RPC 接口驱动列表、详情、搜索、分类、购物车、收藏等主数据，接口不少于 5 个且包含列表、详情、搜索。
3. 完成后台 3 个实体（商品、分类、用户）的增删改查、搜索与分页，并配备由接口真实数据驱动的 ECharts 仪表盘。
4. 用 Supabase Auth 实现登录注册、会话保持与后台鉴权拦截。
5. 接入火山方舟 / DeepSeek 大模型，实现「能查商品、能多轮、能流式输出、能给商品卡片」的 AI 客服。
6. 按课程规范完成命名、注释、agents.md、提示词记录、接口文档、数据库文档、演示视频、项目报告与项目发布。

### 1.2 范围说明

- 本期做 PC 端，不要求响应式；不做真实支付与物流，结算按钮为交互演示。
- 旧的天猫首页、新闻列表、数据库连接页全部替换，不进入商城导航。
- 商品图片、图标、字体全部本地化，图片不使用带文字截图，页面文字全部由 HTML + CSS 渲染。

---

## 2. 需求分析

### 2.1 用户角色与场景

| 角色 | 访问范围 | 典型场景 |
| --- | --- | --- |
| 游客 | 首页、列表、详情、搜索、分类、登录、注册 | 浏览商品、按分类/关键词查找、查看详情、注册登录 |
| 登录用户 | 上述页面 + 购物车、收藏、个人中心、AI 客服 | 加购、改数量、收藏、查看个人资料、咨询客服 |
| 管理员 | 后台登录、仪表盘、商品/分类/用户管理 | 维护商品与分类、查看用户、查看统计数据 |

### 2.2 功能需求

| 编号 | 功能 | 需求描述 | 优先级 |
| --- | --- | --- | --- |
| FR-01 | 首页 | 京东风格顶部导航、搜索框、轮播图、分类快捷入口、秒杀/推荐楼层、页脚 | 高 |
| FR-02 | 商品列表 | 按分类筛选、价格排序、分页、卡片列表、悬停动效 | 高 |
| FR-03 | 商品详情 | URL 传参 id 加载、图集与放大镜、价格/库存/销量、数量选择、加入购物车、收藏、相关推荐 | 高 |
| FR-04 | 搜索 | 关键词搜索、搜索联想、结果过滤、排序、分页、空状态 | 高 |
| FR-05 | 分类页 | 左侧一二级分类树、右侧对应商品、分类联动 | 中 |
| FR-06 | 购物车 | 列表、全选/单选、数量加减、删除、合计金额、去结算（演示） | 高 |
| FR-07 | 收藏 | 收藏列表、取消收藏、加入购物车 | 中 |
| FR-08 | 登录 | 邮箱 + 密码、表单校验、登录态保持、支持 redirect 回跳 | 高 |
| FR-09 | 注册 | 邮箱 + 密码 + 确认密码、格式校验、注册后自动登录 | 高 |
| FR-10 | 个人中心 | 用户资料、头像/昵称、我的购物车/收藏入口、退出登录 | 中 |
| FR-11 | 后台登录 | 管理员登录校验，非管理员拒绝进入后台 | 高 |
| FR-12 | 后台仪表盘 | 商品总数、分类分布、近 7 天新增、价格区间分布图表（ECharts，接口真实数据） | 高 |
| FR-13 | 商品管理 | 列表、搜索、分页、新增、编辑、删除、上下架 | 高 |
| FR-14 | 分类管理 | 列表、搜索、分页、新增、编辑、删除 | 高 |
| FR-15 | 用户管理 | 列表、搜索、分页、查看、编辑角色/资料、删除 | 高 |
| FR-16 | 权限拦截 | 未登录访问后台页面跳转登录；未授权接口返回 401/403 | 高 |
| FR-17 | AI 客服 | 悬浮客服窗、快捷问题、多轮对话、流式输出、商品卡片、加购动作、兜底回答 | 高 |
| FR-18 | 后台购物车查看 | 查看全部购物车记录、搜索、分页（可选增强） | 低 |

### 2.3 非功能需求

| 类别 | 要求 |
| --- | --- |
| 命名规范 | 类名、变量、函数、表名、字段名统一 `wang_` 前缀；文件头注释含姓名/学号/时间 |
| 资源规范 | 图片、图标、字体、第三方库全部本地；禁止任何 CDN、Vue、React、jQuery、Bootstrap、UI 框架 |
| 性能 | 首屏可交互 < 3s；列表每页 12 条；图片懒加载；Canvas 动画在页面隐藏时暂停 |
| 兼容性 | Chrome / Edge 最新版；1280 / 1440 / 1920 三档视口显示正常 |
| 安全 | 大模型密钥仅存 Edge Function 环境变量；Supabase RLS 控制数据访问；后台接口鉴权 |
| 可维护性 | 前后端分离、资源分类存放、公共 CSS/JS 抽离、README 含运行步骤 |
| 可测试性 | 关键功能保留 Network 截图、控制台日志、接口测试记录 |

### 2.4 关键约束

1. 所有代码文件位于 `frontend/`，数据库与函数通过 Supabase 完成。
2. 每张业务表准备 20 条有意义的模拟数据。
3. Git 提交不少于 3 次，提交信息使用 `feat:` / `fix:` / `docs:` 前缀，禁止一次性 push。
4. 至少 1 个页面高精度还原京东，报告中附参考截图与还原说明。
5. 提示词记录不少于 10 条，只追加不覆盖。

---

## 3. 页面规划

### 3.1 前台页面（10 页）

| 序号 | 页面文件 | 页面名称 | 层级 | 必选 | 主要功能 |
| --- | --- | --- | --- | --- | --- |
| 1 | index.html | 首页 | 一级 | 是 | 顶部导航、搜索、轮播、分类入口、秒杀/推荐楼层、页脚；高保真还原京东 |
| 2 | list.html | 商品列表 | 二级 | 是 | 分类筛选、价格排序、分页、商品卡片、悬停动效 |
| 3 | detail.html | 商品详情 | 三级 | 是 | `?id=` 传参、图集、放大镜、数量、加购、收藏、相关推荐 |
| 4 | search.html | 搜索结果 | — | 是 | 关键词搜索、联想、过滤、排序、分页、空状态 |
| 5 | category.html | 分类页 | 二级 | 是 | 左侧分类树、右侧商品、分类联动 |
| 6 | cart.html | 购物车 | — | 是 | 全选/单选、数量加减、删除、合计、结算演示 |
| 7 | favorite.html | 我的收藏 | — | 是 | 收藏列表、取消收藏、加入购物车 |
| 8 | login.html | 登录 | — | 是 | 邮箱密码、校验、登录态保持、redirect 回跳 |
| 9 | register.html | 注册 | — | 是 | 邮箱密码、确认密码、校验、注册后登录 |
| 10 | profile.html | 个人中心 | — | 是 | 资料展示、购物车/收藏入口、退出登录 |

### 3.2 后台页面（单独计算）

| 页面文件 | 页面名称 | 主要功能 |
| --- | --- | --- |
| admin_login.html | 后台登录 | 管理员账号登录，校验 `wang_role = admin` |
| admin.html | 仪表盘 | 统计卡片 + ECharts 图表（分类分布、近 7 天新增、价格区间） |
| admin_goods.html | 商品管理 | 列表、搜索、分页、新增、编辑、删除、上下架 |
| admin_category.html | 分类管理 | 列表、搜索、分页、新增、编辑、删除 |
| admin_user.html | 用户管理 | 列表、搜索、分页、编辑角色/资料、删除 |
| admin_cart.html | 购物车查看（可选） | 全部购物车记录、搜索、分页 |

> 后台页面统一校验登录态与管理员角色，未通过时跳转 `admin_login.html`。

---

## 4. 交互与动画规划

### 4.1 JavaScript 效果（≥6 个，实际规划 10 个）

| 编号 | 效果 | 所在页面 | 用途 | 触发方式 |
| --- | --- | --- | --- | --- |
| JS-01 | 轮播图 | 首页 | 主视觉自动/手动切换 | 自动播放 + 指示点/左右箭头 |
| JS-02 | tab 楼层切换 | 首页 | 推荐/秒杀/新品切换 | 点击标签 |
| JS-03 | 搜索联想 | 首页/搜索页 | 输入关键词展示联想词 | input 防抖 + 回车 |
| JS-04 | 滚动监听 | 全站 | 导航吸顶、楼层高亮 | scroll 事件 |
| JS-05 | 返回顶部 | 全站 | 滚动一定距离出现 | scroll + click |
| JS-06 | 本地存储 | 搜索/详情 | 最近搜索、浏览历史 | localStorage 读写 |
| JS-07 | 表单校验 | 登录/注册/后台表单 | 邮箱、密码、必填校验 | submit + blur |
| JS-08 | 数量加减与合计 | 详情/购物车 | 数量步进、金额实时计算 | click/input |
| JS-09 | 图片放大镜 | 商品详情 | 查看商品细节 | mousemove |
| JS-10 | AI 客服窗 | 全站 | 悬浮对话、流式输出、商品卡片 | click + 发送消息 |

### 4.2 动画规划（≥3 处，覆盖 transition / animation / canvas）

| 编号 | 类型 | 位置 | 说明 |
| --- | --- | --- | --- |
| AN-01 | transition | 商品卡片、按钮、导航 | 悬停位移/阴影/颜色过渡，0.25–0.3s ease |
| AN-02 | animation | 骨架屏、加载提示、轮播指示点 | 骨架屏 shimmer、指示点呼吸，1.2–1.5s infinite |
| AN-03 | canvas | 首页背景 | 轻量粒子连线背景，requestAnimationFrame，页面隐藏时暂停 |

---

## 5. 数据设计

### 5.1 实体关系

- 分类 `wang_category` 1 : N 商品 `wang_goods`
- 用户 `wang_profile` 1 : N 购物车 `wang_cart`
- 用户 `wang_profile` 1 : N 收藏 `wang_favorite`
- 商品 `wang_goods` 1 : N 购物车、收藏

### 5.2 表结构

| 表名 | 字段 | 说明 |
| --- | --- | --- |
| wang_category | wang_id, wang_name, wang_parent_id, wang_level, wang_sort, wang_icon, wang_created_at | 商品分类，支持一二级 |
| wang_goods | wang_id, wang_category_id, wang_title, wang_subtitle, wang_price, wang_original_price, wang_stock, wang_sales, wang_cover, wang_images, wang_description, wang_tags, wang_is_hot, wang_is_new, wang_status, wang_created_at | 商品主表，`wang_images` 为 text[] |
| wang_profile | wang_id, wang_auth_id, wang_username, wang_nickname, wang_phone, wang_avatar, wang_role, wang_created_at | 用户资料，`wang_auth_id` 关联 Supabase Auth 用户，`wang_role` 为 user/admin |
| wang_cart | wang_id, wang_user_id, wang_goods_id, wang_quantity, wang_checked, wang_created_at | 购物车，唯一约束（用户+商品） |
| wang_favorite | wang_id, wang_user_id, wang_goods_id, wang_created_at | 收藏，唯一约束（用户+商品） |

### 5.3 权限设计（RLS）

| 表 | 游客 | 登录用户 | 管理员 |
| --- | --- | --- | --- |
| 分类 | 只读 | 只读 | 增删改查 |
| 商品 | 只读（上架） | 只读（上架） | 增删改查 |
| 用户资料 | 无 | 读/改自己 | 查全部、改角色 |
| 购物车 | 无 | 增删改查自己 | 查全部（可选） |
| 收藏 | 无 | 增删改查自己 | 查全部 |

- 提供 `wang_is_admin()` 安全函数，供后台写操作策略复用。
- 注册后由数据库触发器自动写入 `wang_profile`，默认 `wang_role = user`。

### 5.4 模拟数据

- 分类 20 条（含 8 个一级分类、12 个二级分类）。
- 商品 20 条，覆盖数码、家电、服饰、美妆、食品、家居等分类，含价格、库存、销量、标签、图集。
- 用户资料 20 条（1 个管理员 + 19 个普通用户）。
- 购物车 20 条、收藏 20 条，关联不同用户与商品。
- 所有数据使用真实语义文案，不使用占位符。

---

## 6. 接口设计

> 项目通过 `supabase-js` 调用 Supabase REST/RPC，等价于前后端分离的 JSON 接口；前端统一封装 `{ code, message, data }` 结构并在控制台输出数据与错误。

| 编号 | 接口 | 方法 | 路径/调用 | 说明 |
| --- | --- | --- | --- | --- |
| API-01 | 商品列表 | GET | `/rest/v1/wang_goods?select=*&wang_status=eq.on&limit=12&offset=0` | 首页/列表分页 |
| API-02 | 商品详情 | GET | `/rest/v1/wang_goods?select=*,wang_category(*)&wang_id=eq.{id}` | 按 id 返回单条 |
| API-03 | 商品搜索 | GET | `/rest/v1/wang_goods?select=*&wang_title=ilike.*{kw}*` | 关键词过滤 |
| API-04 | 分类筛选+排序 | GET | `/rest/v1/wang_goods?select=*&wang_category_id=eq.{cid}&order=wang_price.asc` | 分类页/列表页 |
| API-05 | 分类树 | GET | `/rest/v1/wang_category?select=*&order=wang_sort.asc` | 导航与分类页 |
| API-06 | 购物车列表 | GET | `/rest/v1/wang_cart?select=*,wang_goods(*)&wang_user_id=eq.{uid}` | 当前用户购物车 |
| API-07 | 加入购物车 | POST | `/rest/v1/wang_cart` | 唯一约束冲突时改为数量 +1 |
| API-08 | 修改购物车 | PATCH | `/rest/v1/wang_cart?wang_id=eq.{id}` | 修改数量/勾选 |
| API-09 | 删除购物车 | DELETE | `/rest/v1/wang_cart?wang_id=eq.{id}` | 删除单项 |
| API-10 | 收藏增删查 | GET/POST/DELETE | `/rest/v1/wang_favorite` | 收藏列表与切换 |
| API-11 | 注册/登录 | POST | `/auth/v1/signup`、`/auth/v1/token?grant_type=password` | Supabase Auth |
| API-12 | 后台统计 | GET | `/rest/v1/rpc/wang_admin_stats` | 仪表盘图表数据 |
| API-13 | 后台增删改查 | POST/PATCH/DELETE | `/rest/v1/wang_goods` 等 | 需登录且为管理员 |
| API-14 | AI 客服 | POST | `/functions/v1/wang_ai_chat` | SSE 流式返回 |

---

## 7. AI 客服方案

### 7.1 架构

```
浏览器客服窗
  → POST /functions/v1/wang_ai_chat（携带 message、history、page_context）
  → Supabase Edge Function
      → 意图识别（商品咨询 / 售后 / 推荐 / 闲聊）
      → 结构化检索 wang_goods + wang_category（关键词、分类、价格区间）
      → 组装系统提示词（商城规则 + 商品 JSON + 对话历史）
      → 调用火山方舟 / DeepSeek Chat API（stream=true）
      → 逐块转发 SSE
  → 浏览器打字机渲染 + 商品卡片 + 快捷操作
```

### 7.2 高级能力

1. **多轮记忆**：前端保存最近 10 轮对话，随请求带给 Edge Function。
2. **商品检索增强**：按关键词、分类、价格意图查询商品，作为上下文注入，回答中附商品卡片。
3. **流式输出**：SSE 逐字返回，前端打字机显示，降低等待感。
4. **意图分流**：识别推荐、比价、售后、物流等问题，使用不同提示词模板。
5. **可执行动作**：商品卡片支持「查看详情」「加入购物车」，形成客服到下单的闭环。
6. **兜底策略**：接口超时或密钥缺失时返回本地 FAQ（运费、退货、尺码、优惠），保证页面可用。
7. **密钥安全**：`AI_API_KEY` 仅保存在 Supabase Edge Function Secrets，前端不出现任何密钥。
8. **可选升级**：若时间允许，用 `pgvector` + 火山 embedding 对商品描述做向量检索，替换关键词检索。

### 7.3 交互设计

- 全站右下角悬浮按钮，展开客服面板。
- 打开时展示 4 个快捷问题：推荐耳机、查询订单、退货规则、优惠活动。
- 消息气泡区分用户/客服，客服消息支持商品卡片与「加入购物车」按钮。
- 请求中显示打字指示器，失败时展示重试按钮与兜底答案。

---

## 8. 技术架构与目录结构

### 8.1 技术栈

| 层次 | 选型 |
| --- | --- |
| 结构/样式 | HTML5、CSS3（Flex/Grid、变量、过渡、动画） |
| 脚本 | 原生 JavaScript ES6+（模块化 IIFE、fetch/supabase-js、事件委托） |
| 后端 | Supabase（Postgres、Auth、RLS、RPC、Edge Functions） |
| 图表 | ECharts（本地文件） |
| 轮播/动效 | 原生实现为主，可选用本地 Swiper / animate.css |
| 图标/字体 | 本地 iconfont（bootstrap-icons 已有） |
| 版本管理 | Git + GitHub / Gitee |

### 8.2 目录结构

```
24001010410 王嘉仕/
├─ frontend/
│  ├─ index.html
│  ├─ list.html
│  ├─ detail.html
│  ├─ search.html
│  ├─ category.html
│  ├─ cart.html
│  ├─ favorite.html
│  ├─ login.html
│  ├─ register.html
│  ├─ profile.html
│  ├─ admin_login.html
│  ├─ admin.html
│  ├─ admin_goods.html
│  ├─ admin_category.html
│  ├─ admin_user.html
│  ├─ css/        # wang_ 前缀样式
│  ├─ js/         # wang_ 前缀脚本、supabase.min.js、echarts.min.js
│  ├─ images/     # 本地商品/横幅图片
│  └─ fonts/      # iconfont 本地字体
├─ AGENTS.md
├─ readme.md
├─ wangjiashi_prompt.md
├─ Wangjiashi_database.md
├─ wangjiashi-interface.md
└─ wangjiashi-project-plan.md
```

---

## 9. 一周排期（2026-12-03 ～ 2026-12-09）

| 日期 | 阶段 | 主要任务 | 当日产出 | 验收标准 |
| --- | --- | --- | --- | --- |
| 12-03（周四） | 需求与数据底座 | 采集京东首页参考截图；确认 10 页与后台结构；清理旧页面；建 5 张表与 RLS；写入每表 20 条数据；配置 Supabase Auth（关闭邮箱确认）；初始化 agents.md / README / Git | 页面清单、参考截图、数据库文档、表结构、20×5 测试数据 | 5 张表可查询；Auth 注册登录可用；无 CDN |
| 12-04（周五） | 首页与全局 | 设计变量与全局样式；顶部导航、搜索框、轮播、分类入口、秒杀/推荐楼层、页脚；轮播/tab/滚动监听/返回顶部；Canvas 背景 | index.html、全局 CSS/JS | 首页高保真可交互，10 个 JS 效果完成 4 个，动画完成 3 类 |
| 12-05（周六） | 内容浏览页 | 商品列表、搜索、分类 3 页；分类筛选、价格排序、分页、搜索联想、空状态、URL 参数 | list.html、search.html、category.html | 列表/搜索/分类数据真实，接口调用正确 |
| 12-06（周日） | 交易与个人页 | 商品详情（图集、放大镜、数量、加购、收藏、推荐）；购物车；收藏；个人中心 | detail.html、cart.html、favorite.html、profile.html | 加购/改数量/删除/收藏全链路可用 |
| 12-07（周一） | 登录与后台框架 | 登录、注册、Auth 会话保持、路由守卫；后台登录与鉴权；仪表盘框架 + 3 个 ECharts 图表；商品管理起步 | login/register/profile、admin_login、admin、admin_goods 初版 | 未登录无法进后台；图表来自真实统计接口 |
| 12-08（周二） | 后台与 AI 客服 | 商品/分类/用户 3 实体 CRUD + 搜索 + 分页；Edge Function `wang_ai_chat`；客服窗、流式输出、多轮、商品卡片、兜底 FAQ | 后台 3 个管理页、AI 客服 | 3 实体增删改查通过；AI 可流式回答并返回商品卡片 |
| 12-09（周三） | 联调、验收与交付 | 全站联调、20 项评分自查、兼容性检查、Git 提交整理与发布；补接口文档、数据库文档、提示词记录；演示视频脚本与项目报告素材 | 发布链接、文档三件套、视频、报告初稿 | 20 项评分逐项达标；发布链接可访问 |

### 9.1 每日时间建议

- 开发日按 6–8 小时安排：上午 3 小时（页面/样式），下午 3 小时（逻辑/接口），晚上 1–2 小时（联调、记录、提交）。
- 每天结束前提交一次 Git，commit message 与当日功能对应。

---

## 10. 里程碑

| 里程碑 | 时间 | 标志 |
| --- | --- | --- |
| M1 数据底座完成 | 12-03 | 5 张表 + Auth + 测试数据 + 项目骨架 |
| M2 前台主体完成 | 12-06 | 10 个前台页面全部可访问，购物链路闭环 |
| M3 后台完成 | 12-08 | 3 实体 CRUD + 鉴权 + 仪表盘 |
| M4 AI 客服完成 | 12-08 | 流式多轮问答 + 商品卡片 + 兜底 |
| M5 验收发布 | 12-09 | 评分自查完成、文档齐全、项目已发布 |

---

## 11. 评分标准对照（20 项）

| 评分项 | 落实方式 |
| --- | --- |
| 1 网站总体设计 | 10 个前台页 + 5 个后台页，结构完整，viewport 正确 |
| 2 目录结构 | 前后端分离、资源分类、全英文命名、README 含运行步骤 |
| 3 项目规范与命名 | `wang_` 前缀、agents.md、文件头注释 |
| 4 页面相似度 | 还原京东首页，报告附参考截图与还原说明 |
| 5 风格与美观度 | 统一设计变量、栅格、留白、京东红主色 |
| 6 静态资源与图标 | 全本地资源，iconfont ≥3 处，无文字截图 |
| 7 列表与详情 | 列表 Flex/Grid，详情 `?id=` 传参且内容更完整 |
| 8 JavaScript 效果 | 10 个效果，报告说明用途与触发方式 |
| 9 动画设计 | transition / animation / canvas 三类共 ≥3 处 |
| 10 数据与接口 | Supabase 真实数据库，接口 ≥5 且含列表/详情/搜索 |
| 11 登录与注册 | Supabase Auth，校验、会话保持、密码加密（平台内置） |
| 12 后台管理 | 商品/分类/用户 3 实体 CRUD + 搜索 + 分页 + 鉴权 |
| 13 图表设计 | ECharts 3 图，数据来自 RPC 统计接口 |
| 14 LLM 调用 | AI 客服真实调用，密钥在 Edge Function |
| 15 开发过程记录 | 提示词 ≥10 条、接口文档、数据库文档与导出 |
| 16 视频与报告 | 1–3 分钟 MP4 + 按模板撰写报告 |
| 17 项目发布 | GitHub/Gitee 公开，≥3 次规范提交 |
| 18 扩展技术 | AI 客服 + Edge Function + 流式输出 + 图表 |
| 19 创新性与实用性 | 客服到加购闭环、真实购物链路 |
| 20 项目问答 | 答辩前完成代码走读与关键实现说明 |

---

## 12. 风险与应对

| 风险 | 影响 | 应对 |
| --- | --- | --- |
| 1 周工期紧张 | 功能做不完 | 按优先级交付：前台链路 > 后台 3 实体 > AI 客服 > 可选增强 |
| 京东素材版权与本地化 | 资源项扣分 | 参考布局与配色，图片使用自制/生成素材，文字全部 HTML/CSS |
| Supabase Auth 邮箱确认阻塞登录 | 无法登录 | Day1 关闭邮箱确认，配置 Site URL，先用测试账号验证 |
| RLS 策略复杂导致查询失败 | 页面空白 | 先开放读、逐步收紧写；控制台输出错误并逐条排查 |
| 大模型 API 不稳定/额度不足 | AI 客服不可用 | Edge Function 超时兜底 FAQ；保留接口与界面演示 |
| 图片数量多、体积大 | 首屏变慢 | 压缩为 WebP/JPG，懒加载，列表小图 + 详情大图 |
| 旧表与旧页面残留 | 目录与资源扣分 | Day1 清理旧页面与旧表，导航只保留商城页面 |
| 提示词记录不足 | 过程记录扣分 | 每次对话后立即追加，Day7 统一核对 ≥10 条 |

---

## 13. 交付物清单

| 序号 | 交付物 | 要求 |
| --- | --- | --- |
| 1 | 源码包 | 前后端源码，静态资源本地，不含 node_modules 与 .env |
| 2 | README.md + agents.md | 项目概况、技术架构、运行步骤、命名与目录约定 |
| 3 | 提示词记录 | `wangjiashi_prompt.md`，≥10 条，含时间/模型/全文 |
| 4 | 接口文档 | `wangjiashi-interface.md`，含请求参数与响应示例 |
| 5 | 数据库文档 | `Wangjiashi_database.md`，建表 SQL + 测试数据 + 导出文件 |
| 6 | 演示视频 | MP4，1–3 分钟，本人讲解，真实运行 |
| 7 | 项目报告 | 按学院模板，含发布链接、参考截图、提示词截图、每页运行截图 |
| 8 | 发布链接 | GitHub/Gitee 公开仓库或在线访问地址 |

---

## 14. 前置事项与假设

1. **大模型接入信息**：需提供火山方舟的 `API Base URL`、`Model/Endpoint ID` 与 API Key，或 DeepSeek 的 `API Base URL` 与 Key；密钥只写入 Supabase Edge Function Secrets。
2. **参考素材**：开工前保存京东首页 PC 端参考截图，作为页面相似度证据。
3. **旧数据处理**：现有 `yuan_news` / `yuan_users` 及改名 SQL 不再使用；商城新表统一 `wang_` 前缀，旧表在 Day1 清理或归档。
4. **账号体系**：管理员账号在 Day1 通过注册 + SQL 提升 `wang_role = admin` 生成。
5. **发布平台**：优先 GitHub，若网络受限改用 Gitee；Day1 建仓并完成首次提交。
6. 本文档为规划基线，开发中如需调整页面或功能，按「先更新文档、再改代码」执行。

---

> 编制：wangjiashi（24001010410）
> 日期：2026-12-03
> 大模型：DeepSeek-V4.1-Flash
