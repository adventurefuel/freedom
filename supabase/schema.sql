-- Freedom Ministries website forms.
-- Run once in the freedom-ministries Supabase project.
-- The public (anon) key may only INSERT; nobody can read submissions with it.

create table if not exists public.prayer_requests (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text check (char_length(name) <= 120),
  request     text not null check (char_length(request) between 1 and 4000),
  status      text not null default 'new'
);

create table if not exists public.visit_requests (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 120),
  contact     text not null check (char_length(contact) between 3 and 160),
  service     text check (service in ('Sunday 12:30 PM','Tuesday Prayer 6 PM','Tuesday Bible Class 7 PM')),
  status      text not null default 'new'
);

alter table public.prayer_requests enable row level security;
alter table public.visit_requests  enable row level security;

create policy "website can submit prayer requests"
  on public.prayer_requests for insert to anon
  with check (status = 'new');

create policy "website can submit visit requests"
  on public.visit_requests for insert to anon
  with check (status = 'new');

-- Only the insert privilege for the public role.
revoke all on public.prayer_requests from anon;
revoke all on public.visit_requests  from anon;
grant insert (name, request) on public.prayer_requests to anon;
grant insert (name, contact, service) on public.visit_requests to anon;

create table if not exists public.contact_messages (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 120),
  contact     text not null check (char_length(contact) between 3 and 160),
  message     text not null check (char_length(message) between 1 and 4000),
  status      text not null default 'new'
);
alter table public.contact_messages enable row level security;
create policy "website can submit contact messages"
  on public.contact_messages for insert to anon
  with check (status = 'new');
revoke all on public.contact_messages from anon;
grant insert (name, contact, message) on public.contact_messages to anon;
