-- Create profiles table
create table public.profiles (
  id uuid not null default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  address text not null,
  beneficiaries jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint profiles_pkey primary key (id)
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies
create policy "Users can view their own profiles" on public.profiles
  for select
  using (auth.uid() = user_id);

create policy "Users can create their own profiles" on public.profiles
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own profiles" on public.profiles
  for update
  using (auth.uid() = user_id);

create policy "Users can delete their own profiles" on public.profiles
  for delete
  using (auth.uid() = user_id);
