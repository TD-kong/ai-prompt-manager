create extension if not exists pgcrypto;

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null check (char_length(title) between 1 and 120),
  content text not null,
  system_prompt text not null default '',
  category text not null default 'その他',
  tags text[] not null default '{}',
  memo text not null default '',
  is_favorite boolean not null default false,
  use_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists prompts_set_updated_at on public.prompts;
create trigger prompts_set_updated_at before update on public.prompts
for each row execute procedure public.set_updated_at();

create index if not exists prompts_user_id_idx on public.prompts(user_id);
create index if not exists prompts_updated_at_idx on public.prompts(updated_at desc);

alter table public.prompts enable row level security;

drop policy if exists "Users can select own prompts" on public.prompts;
create policy "Users can select own prompts" on public.prompts for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own prompts" on public.prompts;
create policy "Users can insert own prompts" on public.prompts for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update own prompts" on public.prompts;
create policy "Users can update own prompts" on public.prompts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete own prompts" on public.prompts;
create policy "Users can delete own prompts" on public.prompts for delete using (auth.uid() = user_id);
