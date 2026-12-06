begin;

create table if not exists public.user_settings (
  user_id uuid primary key,
  youtube_api_key text not null default '',
  default_region text not null default 'KR',
  fetch_count integer not null default 100 check (fetch_count in (25, 50, 100))
);

alter table public.user_settings enable row level security;
revoke all on public.user_settings from public, anonymous;
grant usage on schema public to authenticated;
grant select, insert, update on public.user_settings to authenticated;

create policy "Settings belong to the authenticated user"
  on public.user_settings as restrictive for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Read own settings"
  on public.user_settings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Create own settings"
  on public.user_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Update own settings"
  on public.user_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
