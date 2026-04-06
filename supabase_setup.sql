-- ==========================================
-- Supabase Setup Script for AI/ML Platform
-- ==========================================

-- 1. Create Profiles Table (Linked to auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  full_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security for Profiles
alter table public.profiles enable row level security;

-- Profile Policies (Only the owner can view/edit their profile)
create policy "Users can view own profile." on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);

-- 2. Trigger to automatically create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ==========================================

-- 3. Create Notes Table
create table public.notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  topic_id text,
  node_id text,
  topic text not null,
  note_content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for fast user lookups
create index idx_notes_user_node on public.notes (user_id, node_id);
create index idx_notes_user_topic on public.notes (user_id, topic_id);

-- Turn on RLS for Notes
alter table public.notes enable row level security;

-- Note Policies (Strict isolation)
create policy "Users can view own notes" on public.notes for select using (auth.uid() = user_id);
create policy "Users can insert own notes" on public.notes for insert with check (auth.uid() = user_id);
create policy "Users can update own notes" on public.notes for update using (auth.uid() = user_id);
create policy "Users can delete own notes" on public.notes for delete using (auth.uid() = user_id);


-- ==========================================

-- 4. Create User Node Layouts Table
create table public.user_node_layouts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  topic_id text not null,
  node_id text not null,
  parent_id text,
  position_x double precision not null,
  position_y double precision not null,
  sort_order integer default 0 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Unique constraint so a user only has one layout per node
alter table public.user_node_layouts add constraint unique_user_node_layout unique (user_id, topic_id, node_id);

-- Turn on RLS for Layouts
alter table public.user_node_layouts enable row level security;

-- Layout Policies
create policy "Users can view own layouts" on public.user_node_layouts for select using (auth.uid() = user_id);
create policy "Users can manage own layouts" on public.user_node_layouts for all using (auth.uid() = user_id);

-- Helper trigger to update 'updated_at' on rows
create extension if not exists moddatetime schema extensions;
create trigger handle_updated_at before update on public.notes
  for each row execute procedure moddatetime (updated_at);
create trigger handle_updated_at before update on public.user_node_layouts
  for each row execute procedure moddatetime (updated_at);
