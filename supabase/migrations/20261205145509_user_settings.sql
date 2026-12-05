create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  youtube_api_key text not null default '',
  default_region text not null default 'KR',
  fetch_count integer not null default 100 check (fetch_count in (25, 50, 100))
);

alter table public.user_settings enable row level security;

revoke all on public.user_settings from public, anon;
grant select, insert, update on public.user_settings to authenticated;

-- Keep ownership mandatory if an existing database has older permissive policies.
create policy "User settings ownership"
  on public.user_settings as restrictive for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Read own user settings"
  on public.user_settings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Insert own user settings"
  on public.user_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Update own user settings"
  on public.user_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
