<!--
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 天猫网页模仿设计

- 姓名：wangjiashi
- 学号：24001010410
- 项目名称：天猫网页模仿设计
- 项目类别：模仿

## 技术栈

- 前端：原生 HTML / CSS / JavaScript
- 后端与数据库：Supabase（使用 supabase mcp 管理）
- 依赖：`@supabase/supabase-js` 已从 CDN 下载到本地 `frontend/js/supabase.min.js`

## 目录结构

```
24001010410 王嘉仕/
├─ frontend/
│  ├─ index.html          首页（项目介绍 + 页面导航 + Canvas 背景动画）
│  ├─ css/
│  │  └─ yuan_index.css   首页样式
│  ├─ js/
│  │  ├─ yuan_index.js    首页 Canvas 背景动画
│  │  └─ supabase.min.js  本地化的 supabase-js
│  ├─ fonts/              iconfont 图标文件（如有）
│  └─ images/             图片资源
├─ AGENTS.md              项目开发规则
├─ wangjiashi_prompt.md   开发提示词记录
├─ Wangjiashi_database.md 数据库 SQL 记录（建表/改表/插入时追加）
├─ readme.md              项目说明
└─ .gitignore
```

## 本地运行

方式一：直接用浏览器打开 `frontend/index.html`。

方式二：在 `frontend` 目录启动静态服务器，例如：

```bash
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。

## 说明

- 所有新增页面需在 `frontend/index.html` 的页面导航中追加超链接（文件名含 `detail` 的页面除外）。
- 服务器返回的数据与错误信息统一输出到浏览器控制台。
