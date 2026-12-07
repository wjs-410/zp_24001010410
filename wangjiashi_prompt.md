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
---

## 2026-12-07

- 时间：2026-12-07 12:38
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
根据项目内容填写项目报告
使用已有格式，不确定的地方标红，截图自己截。
``

- 输出：高级网页设计I 三级项目报告2026_王嘉仕.doc（12 页，13 张截图）
---

## 2026-12-07

- 时间：2026-12-07 13:44
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
新建一个文件夹提交物清单
1. 源码：前端加后端，静态资源本地，包括README(含本地运行步骤)、提示词记录、数据库文档（或JSON），不要提交node_modules。
2. 演示视频，MP4，1至3分钟。
3. 项目报告，包括Git链接或平台发布链接、原型稿或参考截图、提示词文件截图。
4.数据库导出文件（后台方向）或JSON文件（mock方向）或数据库说明文档（baas方向）
``

- 输出：提交物清单/（源码、演示视频、项目报告、数据库文件）
---

## 2026-12-07

- 时间：2026-12-07 13:55
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
e:\gaojiwangyesheji\24001010410 王嘉仕\提交物清单\03_项目报告\高级网页设计I 三级项目报告2026_王嘉仕.doc补充提交物清单要求的
``

- 输出：项目报告新增「四、提交物清单」章节，报告共 14 页
---

## 2026-12-07

- 时间：2026-12-07 14:01
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
网站有这个bug
``

- 附带截图：搜索框输入「手」时，联想下拉被红色导航栏遮挡
- 修复：将 .wang-suggest 的 z-index 由 60 提升到 200，使联想面板显示在吸顶导航之上
---

## 2026-12-07

- 时间：2026-12-07 14:05
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
有没有什么快捷的直接启动服务器然后在浏览器访问http://127.0.0.1:8080/index.html
``

- 输出：新增「启动网站.bat」一键启动脚本与桌面快捷方式「京选商城」
---

## 2026-12-07

- 时间：2026-12-07 14:22
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

``text
新注册的用户为什么不会直接在这里能查到
``

- 现象：后台用户管理按 wang_id 升序分页，新注册用户排在最后一页
- 修复：用户列表改为按 wang_created_at 倒序，新注册用户显示在第一页首位