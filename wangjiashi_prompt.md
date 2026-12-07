<!--
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# wangjiashi_prompt.md

> 记录规则：每次向 AI 发出开发指令后，按时间顺序追加记录「时间 | 提示词全文 | 大模型名称」。禁止覆盖已有内容。

---

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
安装mcp：claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=kebnbqxycattexsntrxf&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks"
```

---

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
添加skill技能：npx skills add supabase/agent-skills
```

---

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
 后台和数据库使用supabase，cdn下载到本地，每个表里有20条有意义的模拟数据。。所有修改的文件都在frontend目录，使用supabase mcp。
## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 yuan_ 开头
- 每个文件头部包含注释块：
  姓名：wangjiashi | 学号：24001010410|
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- wangjiashi_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
-
Wangjiashi_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

---

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
（二） 初始化项目。
提示词参考：
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名、学号、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。
```

---

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
完成一个新闻列表的设计与实现，包括建立数据库表，后台和数据库使用supabase，cdn下载到本地，表里有20条有意义的模拟数据。数据库信息在根目录的database.md文件中记录。所有修改的文件都在frontend目录，不修改任何backend目录，使用supabase mcp。
```

---

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。
```

---

## 2026-12-03

- 时间：2026-12-03 13:45
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
修改规则，.js文件的命名开头不用yuan_用wang_
```

---

## 2026-12-03

- 时间：2026-12-03 13:48
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
.js文件里面的yuan_也换成wang_
```

---

## 2026-12-03

- 时间：2026-12-03 14:15
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
`e:\gaojiwangyesheji\24001010410 王嘉仕\高级网页设计I 三级项目实验指导书.docx`详细规划这个项目与需求分析，进度换成一周内完成，如果需要选择的先询问我，我回答之后继续规划，全部方案确定之后生成一个项目规划文档
```

- 本次确认的选择：
  - 端与后端：PC + Supabase（路径 B）
  - 主题与页面：仿京东商城，10 页内容增强版，全部替换旧页面
  - 后台实体：商品、分类、用户做 CRUD；购物车、收藏为前台业务表
  - LLM：AI 客服问答，尽量高级；已有火山方舟 / DeepSeek Key
  - 登录鉴权：Supabase Auth
  - 文档：Markdown + Word 两份

---

## 2026-12-07

- 时间：2026-12-07 11:59
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
e:\gaojiwangyesheji\24001010410 王嘉仕\wangjiashi-project-plan.md`e:\gaojiwangyesheji\24001010410 王嘉仕\高级网页设计I 三级项目实验指导书.docx根据这两个文档规划完成网页，上传到github，地址是https://github.com/wjs-410/zp_24001010410.git，key api去浏览器自己找一个能用的，需要的任何操作都可以自己操作电脑
``

---

## 2026-12-07

- 时间：2026-12-07 11:59
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
项目是移动端
``

- 本次确认的选择：保留 PC 端并加响应式（桌面布局不变，新增手机断点适配）
---

## 2026-12-07

- 时间：2026-12-07 12:03
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
管理端首页地址
加在我的页面中
``

- 本次确认的选择：加在首页 index.html 的「页面导航」中，入口指向 admin.html