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

---

## 2026-12-03｜京选商城数据库初始化（建表 / RLS / 触发器 / RPC / 种子数据）

> 执行方式：Supabase Dashboard SQL Editor 或 Management API 全量执行；执行结果：5 张表各 20 条数据。

``sql
-- 姓名：wangjiashi | 学号：24001010410
-- 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 说明：京选商城数据库初始化脚本（建表 / RLS / 触发器 / RPC / 种子数据）
-- 执行方式：Supabase Dashboard -> SQL Editor 全量执行

-- ============ 0. 清理旧对象（可重复执行） ============
drop function if exists public.wang_admin_stats();
drop function if exists public.wang_is_admin();
drop table if exists public.wang_favorite cascade;
drop table if exists public.wang_cart cascade;
drop table if exists public.wang_goods cascade;
drop table if exists public.wang_category cascade;
drop table if exists public.wang_profile cascade;

-- ============ 1. 分类表 ============
create table public.wang_category (
  wang_id bigint generated always as identity primary key,
  wang_name text not null,
  wang_parent_id bigint references public.wang_category(wang_id) on delete set null,
  wang_level smallint not null default 1 check (wang_level in (1, 2)),
  wang_sort integer not null default 0,
  wang_icon text not null default 'bi-grid',
  wang_created_at timestamptz not null default now()
);
comment on table public.wang_category is '商品分类表（一二级）';

-- ============ 2. 商品表 ============
create table public.wang_goods (
  wang_id bigint generated always as identity primary key,
  wang_category_id bigint references public.wang_category(wang_id) on delete set null,
  wang_title text not null,
  wang_subtitle text not null default '',
  wang_price numeric(10, 2) not null check (wang_price >= 0),
  wang_original_price numeric(10, 2) not null default 0,
  wang_stock integer not null default 0 check (wang_stock >= 0),
  wang_sales integer not null default 0 check (wang_sales >= 0),
  wang_cover text not null default '',
  wang_images text[] not null default '{}',
  wang_description text not null default '',
  wang_tags text[] not null default '{}',
  wang_is_hot boolean not null default false,
  wang_is_new boolean not null default false,
  wang_status text not null default 'on' check (wang_status in ('on', 'off')),
  wang_created_at timestamptz not null default now()
);
comment on table public.wang_goods is '商品主表';

-- ============ 3. 用户资料表 ============
create table public.wang_profile (
  wang_id bigint generated always as identity primary key,
  wang_auth_id uuid unique references auth.users(id) on delete cascade,
  wang_username text not null unique,
  wang_nickname text not null default '',
  wang_phone text not null default '',
  wang_avatar text not null default '',
  wang_role text not null default 'user' check (wang_role in ('user', 'admin')),
  wang_created_at timestamptz not null default now()
);
comment on table public.wang_profile is '用户资料表（关联 Supabase Auth）';

-- ============ 4. 购物车表 ============
create table public.wang_cart (
  wang_id bigint generated always as identity primary key,
  wang_user_id bigint not null references public.wang_profile(wang_id) on delete cascade,
  wang_goods_id bigint not null references public.wang_goods(wang_id) on delete cascade,
  wang_quantity integer not null default 1 check (wang_quantity between 1 and 99),
  wang_checked boolean not null default true,
  wang_created_at timestamptz not null default now(),
  unique (wang_user_id, wang_goods_id)
);
comment on table public.wang_cart is '购物车表';

-- ============ 5. 收藏表 ============
create table public.wang_favorite (
  wang_id bigint generated always as identity primary key,
  wang_user_id bigint not null references public.wang_profile(wang_id) on delete cascade,
  wang_goods_id bigint not null references public.wang_goods(wang_id) on delete cascade,
  wang_created_at timestamptz not null default now(),
  unique (wang_user_id, wang_goods_id)
);
comment on table public.wang_favorite is '收藏表';

-- ============ 6. 管理员判定函数 ============
create or replace function public.wang_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.wang_profile p
    where p.wang_auth_id = auth.uid() and p.wang_role = 'admin'
  );
$$;
comment on function public.wang_is_admin() is '判断当前登录用户是否为管理员';

-- ============ 7. 注册后自动写入用户资料 ============
create or replace function public.wang_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_base text;
  v_name text;
  v_idx int := 0;
begin
  v_base := split_part(coalesce(new.email, 'user'), '@', 1);
  v_name := v_base;
  while exists (select 1 from public.wang_profile where wang_username = v_name) loop
    v_idx := v_idx + 1;
    v_name := v_base || v_idx::text;
  end loop;

  insert into public.wang_profile (wang_auth_id, wang_username, wang_nickname, wang_avatar, wang_role)
  values (
    new.id,
    v_name,
    coalesce(nullif(new.raw_user_meta_data->>'nickname', ''), v_name),
    '',
    'user'
  );
  return new;
end;
$$;

drop trigger if exists wang_on_auth_user_created on auth.users;
create trigger wang_on_auth_user_created
after insert on auth.users
for each row execute function public.wang_handle_new_user();

-- ============ 8. 后台统计 RPC ============
create or replace function public.wang_admin_stats()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'totals', jsonb_build_object(
      'goods', (select count(*) from public.wang_goods),
      'categories', (select count(*) from public.wang_category),
      'users', (select count(*) from public.wang_profile),
      'carts', (select count(*) from public.wang_cart),
      'favorites', (select count(*) from public.wang_favorite),
      'stock', (select coalesce(sum(wang_stock), 0) from public.wang_goods),
      'sales', (select coalesce(sum(wang_sales), 0) from public.wang_goods)
    ),
    'categories', (
      select coalesce(jsonb_agg(jsonb_build_object('name', c.wang_name, 'value', coalesce(g.cnt, 0)) order by c.wang_sort), '[]'::jsonb)
      from public.wang_category c
      left join (
        select coalesce(pc.wang_id, g.wang_category_id) as cid, count(*) as cnt
        from public.wang_goods g
        left join public.wang_category cc on cc.wang_id = g.wang_category_id
        left join public.wang_category pc on pc.wang_id = cc.wang_parent_id
        group by 1
      ) g on g.cid = c.wang_id
      where c.wang_level = 1
    ),
    'recent', (
      select coalesce(jsonb_agg(jsonb_build_object('date', to_char(d, 'MM-DD'), 'value', coalesce(x.cnt, 0)) order by d), '[]'::jsonb)
      from generate_series(current_date - 6, current_date, interval '1 day') d
      left join (
        select wang_created_at::date as dt, count(*) as cnt
        from public.wang_goods group by 1
      ) x on x.dt = d::date
    ),
    'price', (
      select jsonb_build_array(
        jsonb_build_object('name', '0-99 元', 'value', count(*) filter (where wang_price < 100)),
        jsonb_build_object('name', '100-499 元', 'value', count(*) filter (where wang_price >= 100 and wang_price < 500)),
        jsonb_build_object('name', '500-1999 元', 'value', count(*) filter (where wang_price >= 500 and wang_price < 2000)),
        jsonb_build_object('name', '2000-4999 元', 'value', count(*) filter (where wang_price >= 2000 and wang_price < 5000)),
        jsonb_build_object('name', '5000 元以上', 'value', count(*) filter (where wang_price >= 5000))
      )
      from public.wang_goods
    ),
    'hot', (
      select coalesce(jsonb_agg(jsonb_build_object('name', t.wang_title, 'value', t.wang_sales) order by t.wang_sales desc), '[]'::jsonb)
      from (
        select wang_title, wang_sales from public.wang_goods order by wang_sales desc limit 6
      ) t
    )
  );
$$;
comment on function public.wang_admin_stats() is '后台仪表盘统计数据';

-- ============ 9. 行级安全（RLS） ============
alter table public.wang_category enable row level security;
alter table public.wang_goods enable row level security;
alter table public.wang_profile enable row level security;
alter table public.wang_cart enable row level security;
alter table public.wang_favorite enable row level security;

-- 分类：所有人可读，管理员可写
drop policy if exists wang_category_read on public.wang_category;
create policy wang_category_read on public.wang_category for select using (true);
drop policy if exists wang_category_write on public.wang_category;
create policy wang_category_write on public.wang_category for all
  using (public.wang_is_admin()) with check (public.wang_is_admin());

-- 商品：上架商品所有人可读，管理员可读写全部
drop policy if exists wang_goods_read on public.wang_goods;
create policy wang_goods_read on public.wang_goods for select
  using (wang_status = 'on' or public.wang_is_admin());
drop policy if exists wang_goods_write on public.wang_goods;
create policy wang_goods_write on public.wang_goods for all
  using (public.wang_is_admin()) with check (public.wang_is_admin());

-- 用户资料：本人或管理员可读，本人可改，管理员可增删改
drop policy if exists wang_profile_read on public.wang_profile;
create policy wang_profile_read on public.wang_profile for select
  using (wang_auth_id = auth.uid() or public.wang_is_admin());
drop policy if exists wang_profile_update_self on public.wang_profile;
create policy wang_profile_update_self on public.wang_profile for update
  using (wang_auth_id = auth.uid()) with check (wang_auth_id = auth.uid());
drop policy if exists wang_profile_admin on public.wang_profile;
create policy wang_profile_admin on public.wang_profile for all
  using (public.wang_is_admin()) with check (public.wang_is_admin());

-- 购物车：仅本人可读写，管理员可读
drop policy if exists wang_cart_owner on public.wang_cart;
create policy wang_cart_owner on public.wang_cart for all
  using (exists (select 1 from public.wang_profile p where p.wang_id = wang_user_id and p.wang_auth_id = auth.uid()))
  with check (exists (select 1 from public.wang_profile p where p.wang_id = wang_user_id and p.wang_auth_id = auth.uid()));
drop policy if exists wang_cart_admin_read on public.wang_cart;
create policy wang_cart_admin_read on public.wang_cart for select using (public.wang_is_admin());

-- 收藏：仅本人可读写，管理员可读
drop policy if exists wang_favorite_owner on public.wang_favorite;
create policy wang_favorite_owner on public.wang_favorite for all
  using (exists (select 1 from public.wang_profile p where p.wang_id = wang_user_id and p.wang_auth_id = auth.uid()))
  with check (exists (select 1 from public.wang_profile p where p.wang_id = wang_user_id and p.wang_auth_id = auth.uid()));
drop policy if exists wang_favorite_admin_read on public.wang_favorite;
create policy wang_favorite_admin_read on public.wang_favorite for select using (public.wang_is_admin());

-- ============ 10. 分类种子数据（20 条） ============
insert into public.wang_category (wang_name, wang_parent_id, wang_level, wang_sort, wang_icon) values
  ('数码产品', null, 1, 1, 'bi-phone'),
  ('家用电器', null, 1, 2, 'bi-tv'),
  ('服饰鞋包', null, 1, 3, 'bi-bag'),
  ('美妆个护', null, 1, 4, 'bi-droplet'),
  ('食品生鲜', null, 1, 5, 'bi-cup-hot'),
  ('家居日用', null, 1, 6, 'bi-house'),
  ('运动户外', null, 1, 7, 'bi-bicycle'),
  ('母婴玩具', null, 1, 8, 'bi-balloon');

insert into public.wang_category (wang_name, wang_parent_id, wang_level, wang_sort, wang_icon) values
  ('手机通讯', 1, 2, 1, 'bi-phone'),
  ('电脑办公', 1, 2, 2, 'bi-laptop'),
  ('影音娱乐', 1, 2, 3, 'bi-headphones'),
  ('厨房电器', 2, 2, 1, 'bi-cup-straw'),
  ('生活电器', 2, 2, 2, 'bi-plug'),
  ('男装女装', 3, 2, 1, 'bi-person'),
  ('鞋靴箱包', 3, 2, 2, 'bi-handbag'),
  ('护肤彩妆', 4, 2, 1, 'bi-magic'),
  ('休闲零食', 5, 2, 1, 'bi-basket'),
  ('家纺床品', 6, 2, 1, 'bi-moon-stars'),
  ('运动装备', 7, 2, 1, 'bi-trophy'),
  ('童装玩具', 8, 2, 1, 'bi-balloon-heart');

-- ============ 11. 商品种子数据（20 条） ============
insert into public.wang_goods
  (wang_category_id, wang_title, wang_subtitle, wang_price, wang_original_price, wang_stock, wang_sales, wang_cover, wang_images, wang_description, wang_tags, wang_is_hot, wang_is_new, wang_status, wang_created_at) values
  (9, '京选 5G 智能手机 12GB+256GB 曜石黑', '骁龙旗舰芯片 | 2K 护眼直屏 | 5000mAh', 2999.00, 3599.00, 320, 1860, 'images/goods/g01.jpg', array['images/goods/g01.jpg','images/goods/g01b.jpg'], '京选 5G 智能手机采用旗舰处理器与 2K 高刷直屏，支持 66W 快充，日常拍照与游戏体验均衡。', array['5G','旗舰','热销'], true, false, 'on', now() - interval '2 days'),
  (10, '京选轻薄笔记本电脑 14 英寸 16GB+512GB', '2.8K 高色域屏 | 全金属机身 | 长续航', 4899.00, 5299.00, 120, 940, 'images/goods/g02.jpg', array['images/goods/g02.jpg','images/goods/g02b.jpg'], '轻薄机身仅 1.3kg，2.8K 高色域屏幕适合办公与设计，支持 PD 快充与指纹解锁。', array['办公','轻薄','新品'], false, true, 'on', now() - interval '1 days'),
  (11, '无线降噪蓝牙耳机 入耳式 长续航', '主动降噪 40dB | 蓝牙 5.3 | 40 小时续航', 399.00, 499.00, 860, 3260, 'images/goods/g03.jpg', array['images/goods/g03.jpg','images/goods/g03b.jpg'], '双馈主动降噪，通勤地铁也能安静听歌；单次续航 8 小时，配合充电仓可达 40 小时。', array['降噪','无线','爆款'], true, false, 'on', now() - interval '5 days'),
  (9, '京选智能手表 运动健康监测', '血氧心率 | 独立 GPS | 14 天续航', 899.00, 1099.00, 430, 1120, 'images/goods/g04.jpg', array['images/goods/g04.jpg','images/goods/g04b.jpg'], '支持 100 余种运动模式，全天候心率与血氧监测，续航最长 14 天。', array['智能穿戴','运动'], false, false, 'on', now() - interval '9 days'),
  (12, '京选变频空调 1.5 匹 一级能效', '新一级能效 | 静音省电 | 自清洁', 2699.00, 3199.00, 96, 640, 'images/goods/g05.jpg', array['images/goods/g05.jpg','images/goods/g05b.jpg'], '新一级能效变频压缩机，制冷快、噪音低，支持自清洁与智能睡眠模式。', array['空调','一级能效'], true, false, 'on', now() - interval '12 days'),
  (12, '多功能破壁料理机 家用大容量', '1.75L 大容量 | 八叶刀头 | 一键清洗', 599.00, 799.00, 260, 780, 'images/goods/g06.jpg', array['images/goods/g06.jpg','images/goods/g06b.jpg'], '高转速破壁电机，豆浆、米糊、果汁一机多用，支持预约与一键自清洗。', array['厨房','料理机'], false, false, 'on', now() - interval '15 days'),
  (13, '京选滚筒洗衣机 10 公斤 洗烘一体', '洗烘一体 | 除菌螨 | 变频静音', 3299.00, 3899.00, 72, 410, 'images/goods/g07.jpg', array['images/goods/g07.jpg','images/goods/g07b.jpg'], '10 公斤大容量洗烘一体，蒸汽除菌除螨，变频电机运行安静。', array['洗衣机','除菌'], false, false, 'on', now() - interval '18 days'),
  (14, '男士商务休闲夹克 春秋款', '弹力面料 | 免烫抗皱 | 多色可选', 359.00, 459.00, 540, 1290, 'images/goods/g08.jpg', array['images/goods/g08.jpg','images/goods/g08b.jpg'], '挺括弹力面料，通勤与休闲都能穿，内里顺滑不闷热。', array['男装','夹克'], false, false, 'on', now() - interval '21 days'),
  (14, '女士针织连衣裙 秋冬新款', '柔软针织 | 收腰显瘦 | 通勤百搭', 299.00, 399.00, 480, 1560, 'images/goods/g09.jpg', array['images/goods/g09.jpg','images/goods/g09b.jpg'], '细腻针织面料，垂坠感好，收腰版型显瘦，搭配大衣也很好看。', array['女装','连衣裙','新款'], true, true, 'on', now() - interval '3 days'),
  (15, '轻便跑步鞋 缓震透气', '回弹中底 | 透气网面 | 防滑耐磨', 429.00, 529.00, 620, 2080, 'images/goods/g10.jpg', array['images/goods/g10.jpg','images/goods/g10b.jpg'], '轻量回弹中底，长时间跑步脚感舒适，透气网面适合四季穿着。', array['跑鞋','运动'], true, false, 'on', now() - interval '25 days'),
  (15, '真皮通勤单肩包', '头层牛皮 | 大容量 | 可放 14 寸电脑', 699.00, 899.00, 210, 530, 'images/goods/g11.jpg', array['images/goods/g11.jpg','images/goods/g11b.jpg'], '头层牛皮质感细腻，内部多隔层设计，通勤出差都实用。', array['箱包','真皮'], false, false, 'on', now() - interval '28 days'),
  (16, '烟酰胺精华液 30ml 提亮肤色', '5% 烟酰胺 | 温和提亮 | 补水保湿', 259.00, 329.00, 380, 2410, 'images/goods/g12.jpg', array['images/goods/g12.jpg','images/goods/g12b.jpg'], '5% 烟酰胺复配透明质酸，改善暗沉，质地清爽易吸收。', array['护肤','精华','热销'], true, false, 'on', now() - interval '30 days'),
  (16, '保湿修护面霜 50g', '神经酰胺 | 修护屏障 | 敏感肌可用', 189.00, 239.00, 460, 1730, 'images/goods/g13.jpg', array['images/goods/g13.jpg','images/goods/g13b.jpg'], '神经酰胺与角鲨烷复配，夜间修护干燥屏障，肤感不油腻。', array['面霜','保湿'], false, false, 'on', now() - interval '32 days'),
  (17, '每日坚果礼盒 750g 30 包', '独立小包 | 六种坚果 | 新鲜烘焙', 89.90, 129.00, 900, 5210, 'images/goods/g14.jpg', array['images/goods/g14.jpg','images/goods/g14b.jpg'], '六种坚果果干科学配比，独立小包装方便携带，办公室零食常备。', array['零食','坚果','礼盒'], true, false, 'on', now() - interval '34 days'),
  (17, '云南小粒咖啡豆 500g', '中度烘焙 | 坚果可可风味 | 新鲜烘焙', 69.00, 99.00, 700, 2980, 'images/goods/g15.jpg', array['images/goods/g15.jpg','images/goods/g15b.jpg'], '云南高海拔产区小粒咖啡，中度烘焙，坚果与可可风味均衡。', array['咖啡','食品'], false, false, 'on', now() - interval '36 days'),
  (18, '全棉四件套 1.8m 床品', '60 支长绒棉 | 亲肤透气 | 多色可选', 399.00, 599.00, 330, 880, 'images/goods/g16.jpg', array['images/goods/g16.jpg','images/goods/g16b.jpg'], '60 支长绒棉面料，亲肤透气，四季可用，做工细致不易起球。', array['家纺','四件套'], false, false, 'on', now() - interval '6 days'),
  (18, '记忆棉护颈枕 一对装', '慢回弹 | 护颈曲线 | 可拆洗枕套', 159.00, 219.00, 520, 1140, 'images/goods/g17.jpg', array['images/goods/g17.jpg','images/goods/g17b.jpg'], '慢回弹记忆棉贴合颈部曲线，缓解久坐疲劳，枕套可拆洗。', array['家居','枕头'], false, false, 'on', now() - interval '20 days'),
  (19, '折叠跑步机 家用静音', '免安装折叠 | 静音减震 | 12 种程序', 1599.00, 1999.00, 88, 260, 'images/goods/g18.jpg', array['images/goods/g18.jpg','images/goods/g18b.jpg'], '免安装折叠设计，收纳不占地，静音减震跑带适合家庭使用。', array['健身','跑步机'], false, false, 'on', now() - interval '10 days'),
  (20, '儿童益智积木 200 粒', '大颗粒 | 安全无毛刺 | 3 岁以上', 129.00, 169.00, 640, 1960, 'images/goods/g19.jpg', array['images/goods/g19.jpg','images/goods/g19b.jpg'], '大颗粒积木圆角处理，安全耐玩，锻炼动手能力与空间想象。', array['玩具','益智'], false, true, 'on', now() - interval '4 days'),
  (20, '婴儿纸尿裤 L 码 3 包', '超薄透气 | 快速吸收 | 柔软亲肤', 219.00, 279.00, 410, 3060, 'images/goods/g20.jpg', array['images/goods/g20.jpg','images/goods/g20b.jpg'], '超薄芯体快速吸收，透气底膜减少闷热，柔软亲肤适合宝宝日常使用。', array['母婴','纸尿裤'], true, false, 'on', now() - interval '8 days');

-- ============ 12. 用户资料种子数据（20 条，1 管理员 + 19 普通用户） ============
insert into public.wang_profile (wang_username, wang_nickname, wang_phone, wang_avatar, wang_role, wang_created_at) values
  ('admin_wang', '商城管理员', '13800000001', 'images/avatars/a01.jpg', 'admin', now() - interval '40 days'),
  ('wang_li', '李同学', '13800000002', 'images/avatars/a02.jpg', 'user', now() - interval '35 days'),
  ('wang_zhang', '张先生', '13800000003', 'images/avatars/a03.jpg', 'user', now() - interval '34 days'),
  ('wang_chen', '陈小姐', '13800000004', 'images/avatars/a04.jpg', 'user', now() - interval '33 days'),
  ('wang_liu', '刘女士', '13800000005', 'images/avatars/a05.jpg', 'user', now() - interval '32 days'),
  ('wang_zhao', '赵先生', '13800000006', 'images/avatars/a06.jpg', 'user', now() - interval '31 days'),
  ('wang_sun', '孙同学', '13800000007', 'images/avatars/a07.jpg', 'user', now() - interval '30 days'),
  ('wang_zhou', '周女士', '13800000008', 'images/avatars/a08.jpg', 'user', now() - interval '29 days'),
  ('wang_wu', '吴先生', '13800000009', 'images/avatars/a09.jpg', 'user', now() - interval '28 days'),
  ('wang_zheng', '郑同学', '13800000010', 'images/avatars/a10.jpg', 'user', now() - interval '27 days'),
  ('wang_feng', '冯女士', '13800000011', 'images/avatars/a11.jpg', 'user', now() - interval '26 days'),
  ('wang_he', '何先生', '13800000012', 'images/avatars/a12.jpg', 'user', now() - interval '25 days'),
  ('wang_xu', '许同学', '13800000013', 'images/avatars/a13.jpg', 'user', now() - interval '24 days'),
  ('wang_ma', '马女士', '13800000014', 'images/avatars/a14.jpg', 'user', now() - interval '23 days'),
  ('wang_luo', '罗先生', '13800000015', 'images/avatars/a15.jpg', 'user', now() - interval '22 days'),
  ('wang_gao', '高同学', '13800000016', 'images/avatars/a16.jpg', 'user', now() - interval '21 days'),
  ('wang_lin', '林女士', '13800000017', 'images/avatars/a17.jpg', 'user', now() - interval '20 days'),
  ('wang_qin', '秦先生', '13800000018', 'images/avatars/a18.jpg', 'user', now() - interval '19 days'),
  ('wang_tang', '唐同学', '13800000019', 'images/avatars/a19.jpg', 'user', now() - interval '18 days'),
  ('wang_deng', '邓女士', '13800000020', 'images/avatars/a20.jpg', 'user', now() - interval '17 days');

-- ============ 13. 购物车种子数据（20 条） ============
insert into public.wang_cart (wang_user_id, wang_goods_id, wang_quantity, wang_checked, wang_created_at) values
  (2, 1, 1, true, now() - interval '3 hours'),
  (2, 3, 2, true, now() - interval '2 hours'),
  (3, 5, 1, true, now() - interval '5 hours'),
  (3, 14, 3, true, now() - interval '1 day'),
  (4, 12, 1, false, now() - interval '6 hours'),
  (4, 13, 1, true, now() - interval '4 hours'),
  (5, 20, 2, true, now() - interval '9 hours'),
  (5, 19, 1, true, now() - interval '2 days'),
  (6, 2, 1, true, now() - interval '1 day'),
  (6, 6, 1, false, now() - interval '12 hours'),
  (7, 10, 1, true, now() - interval '3 days'),
  (8, 4, 1, true, now() - interval '7 hours'),
  (9, 16, 2, true, now() - interval '1 day'),
  (10, 9, 1, true, now() - interval '10 hours'),
  (11, 14, 2, true, now() - interval '5 days'),
  (12, 17, 2, true, now() - interval '6 days'),
  (13, 18, 1, false, now() - interval '8 days'),
  (14, 8, 1, true, now() - interval '9 days'),
  (15, 11, 1, true, now() - interval '4 days'),
  (16, 15, 3, true, now() - interval '11 hours');

-- ============ 14. 收藏种子数据（20 条） ============
insert into public.wang_favorite (wang_user_id, wang_goods_id, wang_created_at) values
  (2, 2, now() - interval '2 days'),
  (2, 12, now() - interval '1 day'),
  (3, 3, now() - interval '3 days'),
  (3, 10, now() - interval '4 days'),
  (4, 5, now() - interval '5 days'),
  (4, 16, now() - interval '6 days'),
  (5, 6, now() - interval '7 days'),
  (5, 19, now() - interval '8 days'),
  (6, 1, now() - interval '2 days'),
  (6, 13, now() - interval '3 days'),
  (7, 9, now() - interval '1 day'),
  (8, 11, now() - interval '4 days'),
  (9, 4, now() - interval '5 days'),
  (10, 14, now() - interval '6 days'),
  (11, 15, now() - interval '7 days'),
  (12, 17, now() - interval '8 days'),
  (13, 18, now() - interval '9 days'),
  (14, 20, now() - interval '10 days'),
  (15, 7, now() - interval '11 days'),
  (16, 8, now() - interval '12 days');

-- ============ 15. 校验 ============
select 'wang_category' as table_name, count(*) as rows from public.wang_category
union all select 'wang_goods', count(*) from public.wang_goods
union all select 'wang_profile', count(*) from public.wang_profile
union all select 'wang_cart', count(*) from public.wang_cart
union all select 'wang_favorite', count(*) from public.wang_favorite;

``n