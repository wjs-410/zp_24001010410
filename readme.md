<!--
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 京选商城（京东风格购物网站）

- 姓名：wangjiashi（王嘉仕）
- 学号：24001010410
- 项目名称：京选商城
- 项目类别：模仿（京东商城风格）+ 自选功能扩展
- 课程：高级网页设计 I · 三级项目

## 一、项目简介

京选商城是一套京东风格购物网站，以 PC 端为主并完成移动端响应式适配，使用原生 HTML5 / CSS3 / ES6+ 开发，后端与数据库使用 Supabase（Postgres + Auth + RLS + RPC）。
网站覆盖「浏览 → 搜索 → 详情 → 加购 → 收藏 → 登录注册 → 个人中心」完整购物链路，并提供独立的商家后台（商品 / 分类 / 用户管理 + ECharts 数据仪表盘）与 AI 智能客服。

## 二、技术栈

| 层次 | 选型 |
| --- | --- |
| 页面结构 | HTML5，语义化标签 |
| 样式 | CSS3（变量、Flex、Grid、过渡、关键帧动画） |
| 脚本 | 原生 JavaScript ES6+（IIFE、async/await、事件委托、fetch 流式读取） |
| 数据库 | Supabase Postgres，5 张业务表，RLS 行级安全 |
| 登录鉴权 | Supabase Auth（邮箱 + 密码，会话保持） |
| 图表 | ECharts 5.5（本地文件 `js/echarts.min.js`） |
| 图标 | Bootstrap Icons（本地字体 `fonts/`） |
| AI 客服 | OpenAI 兼容接口 + SSE 流式输出 + 商品检索增强 + 本地 FAQ 兜底 |
| 版本管理 | Git + GitHub |

> 全部静态资源（图标字体、图表库、商品图片、Banner）均已本地化，页面运行时不依赖任何 CDN，未使用 Vue / React / jQuery / Bootstrap / 任何 UI 框架。

## 三、页面清单

### 前台（10 页）

| 页面 | 文件 | 主要功能 |
| --- | --- | --- |
| 首页 | `index.html` | 京东风格顶部导航、分类菜单、轮播、秒杀、推荐楼层、Canvas 粒子背景 |
| 商品列表 | `list.html` | 分类筛选、价格区间、标签、排序、分页 |
| 商品详情 | `detail.html` | `?id=` 传参、图集、放大镜、数量加减、加购、收藏、相关推荐 |
| 搜索 | `search.html` | 关键词搜索、搜索历史、热门搜索、排序、空状态 |
| 分类 | `category.html` | 左侧一二级分类树、右侧商品、分类联动 |
| 购物车 | `cart.html` | 全选/单选、数量加减、删除、合计、结算演示 |
| 收藏 | `favorite.html` | 收藏列表、取消收藏、加入购物车 |
| 登录 | `login.html` | 邮箱密码登录、校验、redirect 回跳 |
| 注册 | `register.html` | 邮箱、昵称、密码、确认密码校验 |
| 个人中心 | `profile.html` | 资料展示与修改、购物车/收藏统计、最近浏览、退出登录 |

### 后台（5 页）

| 页面 | 文件 | 主要功能 |
| --- | --- | --- |
| 后台登录 | `admin_login.html` | 管理员账号校验，非管理员拒绝进入 |
| 数据仪表盘 | `admin.html` | 统计卡片 + 4 个 ECharts 图表（分类分布、近 7 天新增、价格区间、热销 Top 6） |
| 商品管理 | `admin_goods.html` | 列表、搜索、分类/状态筛选、分页、新增、编辑、删除、上下架 |
| 分类管理 | `admin_category.html` | 列表、搜索、层级筛选、分页、新增、编辑、删除 |
| 用户管理 | `admin_user.html` | 列表、搜索、角色筛选、分页、编辑资料与角色、删除 |

## 四、数据库设计

| 表名 | 说明 | 演示数据 |
| --- | --- | --- |
| `wang_category` | 商品分类（一二级） | 20 条 |
| `wang_goods` | 商品主表 | 20 条 |
| `wang_profile` | 用户资料（关联 Auth） | 20 条 |
| `wang_cart` | 购物车 | 20 条 |
| `wang_favorite` | 收藏 | 20 条 |

- 完整建表 SQL、RLS 策略、触发器、RPC 与测试数据见 [supabase/wang_schema.sql](supabase/wang_schema.sql) 和 [Wangjiashi_database.md](Wangjiashi_database.md)。
- 注册用户由数据库触发器 `wang_handle_new_user` 自动写入 `wang_profile`。
- 管理员判定使用安全函数 `wang_is_admin()`，后台写操作统一受 RLS 保护。

## 五、接口说明

项目通过 `supabase-js` 调用 Supabase REST / RPC / Auth，等价于前后端分离的 JSON 接口，统一封装为 `{ code, message, data }`，请求结果与错误均输出到浏览器控制台。
详细请求参数与响应示例见 [wangjiashi-interface.md](wangjiashi-interface.md)。

## 六、演示账号

| 角色 | 账号 | 密码 |
| --- | --- | --- |
| 管理员 | `admin@wang.shop` | `Wang123456` |
| 普通用户 | 可在注册页自行注册 | — |

后台入口：`frontend/admin_login.html`。

## 七、目录结构

```
24001010410 王嘉仕/
├─ frontend/
│  ├─ index.html / list.html / detail.html / search.html / category.html
│  ├─ cart.html / favorite.html / login.html / register.html / profile.html
│  ├─ admin_login.html / admin.html / admin_goods.html / admin_category.html / admin_user.html
│  ├─ css/
│  │  ├─ wang_common.css      全局设计变量、头部页脚、组件
│  │  ├─ wang_index.css       首页
│  │  ├─ wang_shop.css        列表/搜索/分类/详情/购物车/收藏/个人中心
│  │  └─ wang_admin.css       后台
│  ├─ js/
│  │  ├─ supabase.min.js      本地化的 supabase-js
│  │  ├─ echarts.min.js       本地化的 ECharts
│  │  ├─ wang_supabaseClient.js
│  │  ├─ wang_api.js          统一数据访问层
│  │  ├─ wang_common.js       公共头部页脚、搜索联想、Toast、分页、商品卡片
│  │  ├─ wang_ai.js           AI 客服（流式 + 商品卡片 + 兜底）
│  │  ├─ wang_index.js / wang_list.js / wang_search.js / wang_category.js
│  │  ├─ wang_detail.js / wang_cart.js / wang_favorite.js / wang_profile.js
│  │  ├─ wang_auth.js        登录注册
│  │  └─ wang_admin*.js      后台各页脚本
│  ├─ images/                本地商品图、Banner、头像
│  └─ fonts/                 本地图标字体
├─ supabase/wang_schema.sql  数据库初始化脚本
├─ AGENTS.md
├─ readme.md
├─ wangjiashi_prompt.md      提示词记录（只追加）
├─ Wangjiashi_database.md    数据库 SQL 记录（只追加）
├─ wangjiashi-interface.md   接口文档
└─ wangjiashi-project-plan.md 项目规划文档
```

## 八、本地运行

1. 进入 frontend 目录启动静态服务器（推荐，避免浏览器对本地文件的限制）：

```bash
cd frontend
python -m http.server 8080
```

2. 浏览器访问 `http://localhost:8080/index.html`。
3. 登录管理员账号 `admin@wang.shop / Wang123456`，在右上角「商家后台」进入后台。
4. 注册新用户后可直接加购、收藏、修改个人资料。

> 说明：项目已连接远程 Supabase 项目，无需本地安装数据库即可运行；数据库结构见 `supabase/wang_schema.sql`。

## 九、实现要点

1. **命名规范**：CSS 类名、JS 变量/函数、数据库表与字段统一 `wang_` 前缀，每个文件头部包含姓名、学号、时间与模型注释。
2. **JavaScript 效果**：轮播、楼层切换、搜索联想、滚动吸顶、返回顶部、localStorage 搜索历史与浏览历史、表单校验、数量加减与合计、图片放大镜、AI 客服窗，共 10 个。
3. **动画设计**：卡片与按钮 transition 悬停动效；骨架屏 shimmer、轮播指示点呼吸 animation；首页 Canvas 粒子连线背景（页面隐藏时暂停）。
4. **AI 客服**：多轮对话、商品关键词检索增强、SSE 流式输出、商品卡片可直接加购；接口异常时自动切换本地 FAQ 兜底，保证页面可用。
5. **权限控制**：Supabase RLS 控制数据访问，`wang_is_admin()` 判定管理员；后台页面在进入前校验登录态与角色。
6. **可观测性**：所有接口数据与错误均输出到浏览器控制台，便于课程验收与排查。
7. **响应式适配**：全站页面使用 `width=device-width` 与 1200 / 992 / 768 / 480 四级媒体查询，手机端自动切换为单列或双列布局、横向滚动导航与底部购物车栏，桌面端布局保持不变。
