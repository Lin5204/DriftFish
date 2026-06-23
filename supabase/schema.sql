create extension if not exists pgcrypto;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  content text not null check (char_length(content) between 1 and 200),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  likes integer not null default 0 check (likes >= 0),
  created_at timestamptz not null default now(),
  ip_hash text not null,
  fingerprint text not null
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  reason text not null check (reason in ('垃圾信息', '辱骂', '广告', '其他')),
  created_at timestamptz not null default now()
);

create table if not exists public.message_likes (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  fingerprint text not null,
  created_at timestamptz not null default now(),
  unique (message_id, fingerprint)
);

create index if not exists messages_status_created_at_idx
  on public.messages (status, created_at desc);

create index if not exists messages_fingerprint_created_at_idx
  on public.messages (fingerprint, created_at desc);

create index if not exists reports_message_id_idx
  on public.reports (message_id);

alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.message_likes enable row level security;

revoke all on public.messages from anon, authenticated;
revoke all on public.reports from anon, authenticated;
revoke all on public.message_likes from anon, authenticated;

drop policy if exists service_role_messages_all on public.messages;
create policy service_role_messages_all on public.messages
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists service_role_reports_all on public.reports;
create policy service_role_reports_all on public.reports
  for all
  to service_role
  using (true)
  with check (true);

drop policy if exists service_role_message_likes_all on public.message_likes;
create policy service_role_message_likes_all on public.message_likes
  for all
  to service_role
  using (true)
  with check (true);

create or replace function public.like_message_once(message_id uuid, fingerprint text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.message_likes (message_id, fingerprint)
  values (like_message_once.message_id, like_message_once.fingerprint);

  update public.messages
  set likes = likes + 1
  where id = like_message_once.message_id;
end;
$$;

revoke all on function public.like_message_once(uuid, text) from public;
grant execute on function public.like_message_once(uuid, text) to service_role;
