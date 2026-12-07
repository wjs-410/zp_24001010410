<!--
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库记录（Wangjiashi_database.md）

> 记录规则：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）。禁止覆盖已有内容。
> 数据库：Supabase（project_ref: kebnbqxycattexsntrxf）

---

## 2026-11-30｜创建新闻列表数据表

```sql
-- 新闻列表数据表（天猫网页模仿设计）
create table if not exists public.yuan_news (
  yuan_id bigint generated always as identity primary key,
  yuan_title text not null check (char_length(yuan_title) between 4 and 120),
  yuan_summary text not null default '' check (char_length(yuan_summary) <= 300),
  yuan_content text not null default '',
  yuan_category text not null default '平台动态',
  yuan_author text not null default '天猫编辑部',
  yuan_tags text[] not null default '{}',
  yuan_is_featured boolean not null default false,
  yuan_views integer not null default 0 check (yuan_views >= 0),
  yuan_published_at timestamptz not null default now(),
  yuan_created_at timestamptz not null default now()
);

comment on table public.yuan_news is '新闻列表数据表（天猫网页模仿设计）';

alter table public.yuan_news enable row level security;

drop policy if exists "yuan_news_public_read" on public.yuan_news;
create policy "yuan_news_public_read" on public.yuan_news
  for select using (true);

create index if not exists yuan_news_published_at_idx on public.yuan_news (yuan_published_at desc);
create index if not exists yuan_news_category_idx on public.yuan_news (yuan_category);
```

## 2026-11-30｜插入 20 条模拟新闻数据

```sql
insert into public.yuan_news
  (yuan_title, yuan_summary, yuan_content, yuan_category, yuan_author, yuan_tags, yuan_is_featured, yuan_views, yuan_published_at)
values
('天猫双11全球狂欢季再创新高 成交额稳步增长','今年双11，天猫以更丰富的供给和更顺畅的购物体验，带动全品类成交稳健增长。','本届双11围绕品牌新品、会员权益与即时零售展开，多品类成交实现双位数增长，国货品牌与新兴品类表现亮眼。','平台动态','天猫编辑部',ARRAY['双11','大促'],true,128000,'2026-11-12 09:30:00+08'),
('天猫超级品牌日携手国货美妆 单日销售额破亿','国货美妆品牌在天猫超级品牌日集中上新，单日销售额突破亿元。','活动通过新品首发、直播间专属福利与会员专享券组合，带动精华、彩妆等核心品类销量攀升。','品牌资讯','品牌观察',ARRAY['国货','美妆'],false,46200,'2026-11-28 10:00:00+08'),
('天猫上线AI导购助手 个性化推荐再升级','基于大模型的AI导购助手在天猫上线，帮助用户更快找到心仪商品。','该助手可理解多轮对话与模糊需求，结合用户偏好给出选购建议，并在导购、比价、评价摘要等场景落地。','技术前沿','科技前线',ARRAY['AI','推荐'],true,88400,'2026-11-26 14:20:00+08'),
('冷链物流提速 生鲜品类次日达覆盖更多城市','天猫生鲜与合作伙伴升级冷链网络，次日达服务覆盖城市进一步扩大。','通过产地直发、前置仓与温控运输协同，生鲜订单履约时效和损耗率均得到改善。','物流仓储','物流观察',ARRAY['冷链','生鲜'],false,21300,'2026-11-24 08:45:00+08'),
('天猫新品牌扶持计划发布 助力中小商家成长','新一年度的新品牌扶持计划发布，从流量、营销到数字化工具全面赋能中小商家。','计划面向新锐品牌开放专属会场与成长课程，并提供数据分析工具，帮助商家降低冷启动成本。','平台动态','天猫编辑部',ARRAY['新品牌','中小商家'],false,19700,'2026-11-22 11:10:00+08'),
('国潮服饰成消费新宠 年轻用户占比持续提升','带有传统文化元素的国潮服饰热度攀升，年轻消费者成为购买主力。','从设计联名到面料工艺，国潮服饰在品质与文化表达上不断进阶，带动客单价与复购率同步提升。','消费趋势','消费研究院',ARRAY['国潮','服饰'],false,33100,'2026-11-20 16:00:00+08'),
('天猫国际引入海外小众品牌 跨境消费选择更丰富','天猫国际持续引入海外小众品牌，跨境商品供给更加多元。','平台通过保税仓与海外直邮双通道，缩短跨境履约时效，满足消费者对个性化商品的需求。','平台动态','跨境观察',ARRAY['跨境电商','海外品牌'],false,15400,'2026-11-18 09:15:00+08'),
('绿色包装试点扩大 天猫推动电商可持续发展','天猫联合商家扩大绿色包装试点，减少一次性包装使用。','试点覆盖多个核心品类，通过可循环快递箱与减量化包装方案，降低物流环节的资源消耗。','平台动态','绿色电商',ARRAY['绿色包装','可持续'],false,9800,'2026-11-16 13:40:00+08'),
('直播电商进入精耕期 品牌自播成增长新引擎','品牌自播间运营日益精细，成为品牌稳定增长的重要渠道。','越来越多品牌组建自有直播团队，通过常态化开播与内容策划，沉淀私域用户并提升转化效率。','营销活动','营销观察',ARRAY['直播','品牌自播'],false,27600,'2026-11-14 19:30:00+08'),
('智能家居销量攀升 全屋智能方案受青睐','智能门锁、扫地机器人等品类销量增长，全屋智能方案受到消费者关注。','随着互联协议统一与生态完善，多设备联动体验提升，推动智能家居从单品购买走向整套方案。','消费趋势','家居频道',ARRAY['智能家居','IoT'],false,24500,'2026-11-10 10:50:00+08'),
('天猫会员体系升级 88VIP权益覆盖更多场景','会员权益范围扩大，覆盖购物、生活服务与内容娱乐等更多场景。','升级后的会员体系强化了跨场景权益联动，提升会员活跃度与年度消费贡献。','平台动态','天猫编辑部',ARRAY['会员','88VIP'],false,31200,'2026-11-08 15:25:00+08'),
('宠物经济持续升温 宠物食品与用品双增长','宠物食品、智能猫砂盆等品类成交增长明显，宠物消费持续扩容。','养宠人群对科学喂养与宠物健康关注度提升，带动高附加值宠物商品销售增长。','消费趋势','消费研究院',ARRAY['宠物经济','宠物用品'],false,18900,'2026-11-06 11:05:00+08'),
('天猫超市加码即时零售 小时达服务扩围','天猫超市扩大小时达覆盖范围，即时零售体验进一步提升。','依托城市前置仓与本地履约网络，日用快消品实现更快送达，满足消费者即时性需求。','物流仓储','零售观察',ARRAY['即时零售','小时达'],false,16700,'2026-11-04 08:30:00+08'),
('运动户外赛道火热 露营装备成交翻倍','露营、骑行等户外运动热度延续，相关装备成交显著增长。','消费者对户外装备的专业性与轻量化提出更高要求，推动品牌加快产品迭代。','消费趋势','运动频道',ARRAY['户外','露营'],false,22300,'2026-11-02 17:20:00+08'),
('品牌数字化中台落地 供应链协同效率提升','多家品牌完成数字化中台建设，供应链与营销协同效率明显提升。','通过统一数据口径与库存打通，品牌能够更快速响应市场需求，减少缺货与积压。','技术前沿','科技前线',ARRAY['数字化','供应链'],false,12200,'2026-10-30 14:10:00+08'),
('天猫发布年度消费趋势报告 悦己消费成关键词','年度消费趋势报告显示，悦己、健康与品质成为消费关键词。','报告指出，消费者更愿意为情绪价值与体验付费，个性化与高品质商品增长突出。','消费趋势','消费研究院',ARRAY['消费趋势','报告'],true,156000,'2026-10-28 10:00:00+08'),
('家电以旧换新政策落地 绿色家电迎来换新潮','以旧换新政策带动绿色家电销售，节能产品受到消费者欢迎。','平台联合品牌提供补贴与上门回收服务，推动高能效家电加速普及。','品牌资讯','家电频道',ARRAY['家电','以旧换新'],false,20400,'2026-10-26 09:40:00+08'),
('天猫内容化改版 种草与购物链路进一步打通','首页内容化改版后，种草内容与购物链路衔接更加顺畅。','改版强化了图文、短视频与直播的融合展示，帮助用户从内容发现到下单形成闭环。','平台动态','天猫编辑部',ARRAY['内容化','改版'],false,29800,'2026-10-24 16:35:00+08'),
('母婴消费品质化升级 高端奶粉与辅食受关注','母婴消费向品质化升级，高端奶粉与有机辅食需求增长。','新生代父母更加关注成分安全与营养配比，推动母婴品牌加大研发与品控投入。','消费趋势','母婴频道',ARRAY['母婴','品质消费'],false,14100,'2026-10-22 11:50:00+08'),
('天猫双11预售开启 多品类优惠力度加大','双11预售正式开启，家电、美妆、服饰等多品类推出优惠。','预售期通过定金膨胀、跨店满减与会员券叠加，为消费者提供更实惠的购物方案。','营销活动','营销观察',ARRAY['双11','预售'],false,105000,'2026-10-20 20:00:00+08');
```

## 2026-11-30｜数据校验

```sql
select count(*) as total from public.yuan_news;
-- 结果：20
```

---

## 2026-11-30｜创建数据库连接用户表与校验函数

```sql
create table if not exists public.yuan_users (
  yuan_user_id bigint generated always as identity primary key,
  yuan_username text not null unique,
  yuan_password text not null,
  yuan_created_at timestamptz not null default now()
);

comment on table public.yuan_users is '演示用用户表（数据库连接验证）';

alter table public.yuan_users enable row level security;

-- 不向匿名用户开放表直读，避免账号密码泄露；仅通过函数校验
create or replace function public.yuan_login(p_username text, p_password text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.yuan_users
    where yuan_username = p_username and yuan_password = p_password
  );
$$;

revoke all on function public.yuan_login(text, text) from public;
grant execute on function public.yuan_login(text, text) to anon, authenticated;
```

## 2026-11-30｜插入演示账号

```sql
insert into public.yuan_users (yuan_username, yuan_password)
values
('admin','123456'),
('wangjiashi','24001010410'),
('tmall','tmall2026'),
('guest','guest123'),
('demo','demo123')
on conflict (yuan_username) do nothing;
```

---

## 2026-12-03｜yuan_ → wang_ 全链路改名（SQL 待执行）

> Supabase MCP 当前未连接，以下 SQL 需在 Supabase SQL Editor 执行（或连接 MCP 后由 AI 执行）。执行后前端 wang_ 命名即可正常运行。

```sql
-- 1) 新闻表与字段改名
alter table public.yuan_news rename to wang_news;

alter table public.wang_news rename column yuan_id to wang_id;
alter table public.wang_news rename column yuan_title to wang_title;
alter table public.wang_news rename column yuan_summary to wang_summary;
alter table public.wang_news rename column yuan_content to wang_content;
alter table public.wang_news rename column yuan_category to wang_category;
alter table public.wang_news rename column yuan_author to wang_author;
alter table public.wang_news rename column yuan_tags to wang_tags;
alter table public.wang_news rename column yuan_is_featured to wang_is_featured;
alter table public.wang_news rename column yuan_views to wang_views;
alter table public.wang_news rename column yuan_published_at to wang_published_at;
alter table public.wang_news rename column yuan_created_at to wang_created_at;

comment on table public.wang_news is '新闻列表数据表（天猫网页模仿设计）';

alter policy "yuan_news_public_read" on public.wang_news rename to "wang_news_public_read";

alter index if exists public.yuan_news_published_at_idx rename to wang_news_published_at_idx;
alter index if exists public.yuan_news_category_idx rename to wang_news_category_idx;

-- 2) 用户表与字段改名
alter table public.yuan_users rename to wang_users;

alter table public.wang_users rename column yuan_user_id to wang_user_id;
alter table public.wang_users rename column yuan_username to wang_username;
alter table public.wang_users rename column yuan_password to wang_password;
alter table public.wang_users rename column yuan_created_at to wang_created_at;

comment on table public.wang_users is '演示用用户表（数据库连接验证）';

-- 3) 登录校验函数改名
create or replace function public.wang_login(p_username text, p_password text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.wang_users
    where wang_username = p_username and wang_password = p_password
  );
$$;

revoke all on function public.wang_login(text, text) from public;
grant execute on function public.wang_login(text, text) to anon, authenticated;

drop function if exists public.yuan_login(text, text);

-- 4) 数据校验
select count(*) as total from public.wang_news;
```
