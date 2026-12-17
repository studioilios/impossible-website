create extension if not exists pgcrypto;

create table if not exists public.web_contact_messages (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    email text not null,
    topic text not null,
    message text not null,
    ip_hash text,
    user_agent text,
    status text not null default 'new'
);
create index if not exists web_contact_messages_created_idx on public.web_contact_messages (created_at desc);

create table if not exists public.web_career_profiles (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    name text,
    email text,
    location text,
    role text,
    linkedin text,
    github text,
    huggingface text,
    website text,
    resume_url text,
    note text,
    ip_hash text,
    user_agent text,
    status text not null default 'new'
);
create index if not exists web_career_profiles_created_idx on public.web_career_profiles (created_at desc);

create table if not exists public.web_rate_limits (
    key text primary key,
    window_start timestamptz not null default now(),
    hits integer not null default 0
);

create table if not exists public.web_outbox (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    kind text not null,
    payload jsonb not null,
    status text not null default 'pending' check (status in ('pending', 'processing', 'done', 'dead')),
    attempts integer not null default 0,
    run_after timestamptz not null default now(),
    locked_at timestamptz,
    done_at timestamptz,
    last_error text
);
create index if not exists web_outbox_ready_idx on public.web_outbox (status, run_after);

create table if not exists public.web_page_views (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    visitor_id text not null,
    session_id text not null,
    path text not null,
    referrer_host text,
    country text,
    region text,
    city text,
    timezone text,
    device text,
    browser text,
    os text,
    duration_ms integer not null default 0
);
create index if not exists web_page_views_created_idx on public.web_page_views (created_at);
create index if not exists web_page_views_path_idx on public.web_page_views (path, created_at);

alter table public.web_contact_messages enable row level security;
alter table public.web_career_profiles enable row level security;
alter table public.web_rate_limits enable row level security;
alter table public.web_outbox enable row level security;
alter table public.web_page_views enable row level security;

revoke all on public.web_contact_messages, public.web_career_profiles, public.web_rate_limits, public.web_outbox, public.web_page_views from anon, authenticated;

create or replace function public.web_hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    v_hits integer;
begin
    insert into web_rate_limits as r (key, window_start, hits)
    values (p_key, now(), 1)
    on conflict (key) do update set
        hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
        window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
    returning hits into v_hits;
    return v_hits <= p_max;
end;
$$;

create or replace function public.web_claim_outbox(p_limit integer)
returns setof public.web_outbox
language sql
security definer
set search_path = public
as $$
    update web_outbox
    set status = 'processing', locked_at = now(), attempts = attempts + 1
    where id in (
        select id from web_outbox
        where (status = 'pending' and run_after <= now())
           or (status = 'processing' and locked_at < now() - interval '10 minutes')
        order by id
        limit greatest(1, least(p_limit, 50))
        for update skip locked
    )
    returning *;
$$;

create or replace function public.web_finish_outbox(p_id bigint, p_ok boolean, p_error text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if p_ok then
        update web_outbox set status = 'done', done_at = now(), last_error = null where id = p_id;
    else
        update web_outbox
        set status = case when attempts >= 6 then 'dead' else 'pending' end,
            run_after = now() + make_interval(mins => power(2, least(attempts, 8))::integer),
            last_error = left(p_error, 1000)
        where id = p_id;
    end if;
end;
$$;

create or replace function public.web_track_start(
    p_ip_hash text,
    p_visitor text,
    p_session text,
    p_path text,
    p_referrer_host text,
    p_country text,
    p_region text,
    p_city text,
    p_timezone text,
    p_device text,
    p_browser text,
    p_os text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
    v_id uuid;
begin
    if not web_hit_rate_limit('track:' || p_ip_hash, 120, 60) then
        return null;
    end if;
    insert into web_page_views (visitor_id, session_id, path, referrer_host, country, region, city, timezone, device, browser, os)
    values (p_visitor, p_session, left(p_path, 200), left(p_referrer_host, 120), left(p_country, 80), left(p_region, 80), left(p_city, 80), left(p_timezone, 60), p_device, p_browser, p_os)
    returning id into v_id;
    return v_id;
end;
$$;

create or replace function public.web_track_end(p_id uuid, p_visitor text, p_duration integer)
returns void
language sql
security definer
set search_path = public
as $$
    update web_page_views
    set duration_ms = greatest(duration_ms, least(greatest(p_duration, 0), 3600000))
    where id = p_id
      and visitor_id = p_visitor
      and created_at > now() - interval '12 hours';
$$;

create or replace function public.web_analytics_overview(p_from timestamptz, p_to timestamptz, p_bucket text, p_tz text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
    v_len interval := p_to - p_from;
    v_step interval;
    v_result jsonb;
begin
    if p_bucket not in ('hour', 'day', 'week', 'month') then
        raise exception 'invalid bucket';
    end if;
    v_step := ('1 ' || p_bucket)::interval;

    with cur as (
        select * from web_page_views where created_at >= p_from and created_at < p_to
    ),
    prev as (
        select * from web_page_views where created_at >= p_from - v_len and created_at < p_from
    ),
    slots as (
        select generate_series(
            date_trunc(p_bucket, p_from at time zone p_tz),
            date_trunc(p_bucket, (p_to - interval '1 second') at time zone p_tz),
            v_step
        ) as b
    ),
    cur_series as (
        select date_trunc(p_bucket, created_at at time zone p_tz) as b,
               count(*) as views,
               count(distinct visitor_id) as visitors,
               avg(nullif(duration_ms, 0)) as avg_ms
        from cur group by 1
    ),
    prev_series as (
        select date_trunc(p_bucket, (created_at + v_len) at time zone p_tz) as b,
               count(*) as views,
               count(distinct visitor_id) as visitors,
               avg(nullif(duration_ms, 0)) as avg_ms
        from prev group by 1
    )
    select jsonb_build_object(
        'totals', (
            select jsonb_build_object(
                'views', count(*),
                'visitors', count(distinct visitor_id),
                'sessions', count(distinct session_id),
                'avg_ms', coalesce(round(avg(nullif(duration_ms, 0))), 0),
                'total_ms', coalesce(sum(duration_ms), 0)
            ) from cur
        ),
        'previous', (
            select jsonb_build_object(
                'views', count(*),
                'visitors', count(distinct visitor_id),
                'sessions', count(distinct session_id),
                'avg_ms', coalesce(round(avg(nullif(duration_ms, 0))), 0),
                'total_ms', coalesce(sum(duration_ms), 0)
            ) from prev
        ),
        'series', (
            select coalesce(jsonb_agg(jsonb_build_object(
                't', s.b,
                'views', coalesce(c.views, 0),
                'visitors', coalesce(c.visitors, 0),
                'avg_ms', round(coalesce(c.avg_ms, 0)),
                'prev_views', coalesce(p.views, 0),
                'prev_visitors', coalesce(p.visitors, 0),
                'prev_avg_ms', round(coalesce(p.avg_ms, 0))
            ) order by s.b), '[]'::jsonb)
            from slots s
            left join cur_series c on c.b = s.b
            left join prev_series p on p.b = s.b
        ),
        'pages', (
            select coalesce(jsonb_agg(to_jsonb(t) order by t.views desc), '[]'::jsonb)
            from (
                select path, count(*) as views, count(distinct visitor_id) as visitors,
                       round(coalesce(avg(nullif(duration_ms, 0)), 0)) as avg_ms,
                       coalesce(sum(duration_ms), 0) as total_ms
                from cur group by path order by views desc limit 25
            ) t
        ),
        'countries', (
            select coalesce(jsonb_agg(to_jsonb(t) order by t.visitors desc), '[]'::jsonb)
            from (
                select coalesce(country, 'Unknown') as name, count(*) as views, count(distinct visitor_id) as visitors
                from cur group by 1 order by visitors desc limit 20
            ) t
        ),
        'cities', (
            select coalesce(jsonb_agg(to_jsonb(t) order by t.visitors desc), '[]'::jsonb)
            from (
                select coalesce(city, 'Unknown') as city, coalesce(region, '') as region, coalesce(country, 'Unknown') as country,
                       count(*) as views, count(distinct visitor_id) as visitors,
                       round(coalesce(avg(nullif(duration_ms, 0)), 0)) as avg_ms
                from cur group by 1, 2, 3 order by visitors desc limit 50
            ) t
        ),
        'referrers', (
            select coalesce(jsonb_agg(to_jsonb(t) order by t.views desc), '[]'::jsonb)
            from (
                select coalesce(referrer_host, 'Direct') as name, count(*) as views
                from cur group by 1 order by views desc limit 15
            ) t
        ),
        'devices', (
            select coalesce(jsonb_agg(to_jsonb(t) order by t.views desc), '[]'::jsonb)
            from (select coalesce(device, 'Unknown') as name, count(*) as views from cur group by 1) t
        ),
        'browsers', (
            select coalesce(jsonb_agg(to_jsonb(t) order by t.views desc), '[]'::jsonb)
            from (select coalesce(browser, 'Unknown') as name, count(*) as views from cur group by 1) t
        ),
        'os', (
            select coalesce(jsonb_agg(to_jsonb(t) order by t.views desc), '[]'::jsonb)
            from (select coalesce(os, 'Unknown') as name, count(*) as views from cur group by 1) t
        )
    ) into v_result;

    return v_result;
end;
$$;

create or replace function public.web_analytics_today(p_tz text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
    with recent as (
        select created_at at time zone p_tz as local_at, visitor_id, duration_ms
        from web_page_views
        where created_at > now() - interval '50 hours'
    ),
    bounds as (
        select date_trunc('day', now() at time zone p_tz) as d
    ),
    hrs as (
        select generate_series(0, 23) as h
    ),
    t as (
        select extract(hour from local_at)::int as h, count(*) as views, count(distinct visitor_id) as visitors, avg(nullif(duration_ms, 0)) as avg_ms
        from recent, bounds where local_at >= bounds.d group by 1
    ),
    y as (
        select extract(hour from local_at)::int as h, count(*) as views, count(distinct visitor_id) as visitors, avg(nullif(duration_ms, 0)) as avg_ms
        from recent, bounds where local_at >= bounds.d - interval '1 day' and local_at < bounds.d group by 1
    )
    select jsonb_build_object(
        'live', (select count(distinct session_id) from web_page_views where created_at > now() - interval '5 minutes'),
        'hours', (
            select jsonb_agg(jsonb_build_object(
                'h', hrs.h,
                'today_views', coalesce(t.views, 0),
                'today_visitors', coalesce(t.visitors, 0),
                'today_avg_ms', round(coalesce(t.avg_ms, 0)),
                'yesterday_views', coalesce(y.views, 0),
                'yesterday_visitors', coalesce(y.visitors, 0),
                'yesterday_avg_ms', round(coalesce(y.avg_ms, 0))
            ) order by hrs.h)
            from hrs left join t on t.h = hrs.h left join y on y.h = hrs.h
        )
    );
$$;

create or replace function public.web_prune()
returns void
language sql
security definer
set search_path = public
as $$
    delete from web_rate_limits where window_start < now() - interval '1 day';
    delete from web_outbox where status = 'done' and done_at < now() - interval '30 days';
    delete from web_page_views where created_at < now() - interval '400 days';
$$;

revoke execute on function public.web_hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.web_claim_outbox(integer) from public, anon, authenticated;
revoke execute on function public.web_finish_outbox(bigint, boolean, text) from public, anon, authenticated;
revoke execute on function public.web_track_start(text, text, text, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.web_track_end(uuid, text, integer) from public, anon, authenticated;
revoke execute on function public.web_analytics_overview(timestamptz, timestamptz, text, text) from public, anon, authenticated;
revoke execute on function public.web_analytics_today(text) from public, anon, authenticated;
revoke execute on function public.web_prune() from public, anon, authenticated;

grant execute on function public.web_hit_rate_limit(text, integer, integer) to service_role;
grant execute on function public.web_claim_outbox(integer) to service_role;
grant execute on function public.web_finish_outbox(bigint, boolean, text) to service_role;
grant execute on function public.web_track_start(text, text, text, text, text, text, text, text, text, text, text, text) to service_role;
grant execute on function public.web_track_end(uuid, text, integer) to service_role;
grant execute on function public.web_analytics_overview(timestamptz, timestamptz, text, text) to service_role;
grant execute on function public.web_analytics_today(text) to service_role;
grant execute on function public.web_prune() to service_role;
