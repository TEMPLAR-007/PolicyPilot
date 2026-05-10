-- Enable pgvector extension
create extension if not exists vector;

-- Organizations (each company = one tenant)
create table if not exists public.orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamp with time zone default now()
);

-- Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid references public.orgs(id),
  role text check (role in ('admin', 'employee')) default 'employee',
  full_name text,
  created_at timestamp with time zone default now()
);

-- Documents uploaded by admins
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.orgs(id) not null,
  uploaded_by uuid references public.profiles(id),
  filename text not null,
  file_url text,
  status text default 'processing', -- processing | ready | failed
  created_at timestamp with time zone default now()
);

-- Chunks with vector embeddings
create table if not exists public.chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references public.documents(id) on delete cascade,
  org_id uuid not null, -- denormalized for fast filtering
  content text not null,
  embedding vector(1024),
  created_at timestamp with time zone default now()
);

-- Chat messages per user session
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  org_id uuid not null,
  role text check (role in ('user', 'assistant')),
  content text not null,
  sources jsonb, -- array of {document_id, filename, excerpt}
  created_at timestamp with time zone default now()
);

-- Row Level Security (RLS)
alter table public.orgs enable row level security;
alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.chunks enable row level security;
alter table public.messages enable row level security;

-- Vector Search Function
create or replace function match_chunks (
  query_embedding vector(1024),
  match_threshold float,
  match_count int,
  p_org_id uuid
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    chunks.id,
    chunks.document_id,
    chunks.content,
    1 - (chunks.embedding <=> query_embedding) as similarity
  from chunks
  where chunks.org_id = p_org_id
    and 1 - (chunks.embedding <=> query_embedding) > match_threshold
  order by chunks.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Profiles: Users can only see their own profile
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

-- Documents: Users can only see documents from their own org
create policy "Org document access" on public.documents
  for select using (
    org_id = (select org_id from public.profiles where id = auth.uid())
  );

create policy "Admin document upload" on public.documents
  for insert with check (
    org_id = (select org_id from public.profiles where id = auth.uid())
    AND (select role from public.profiles where id = auth.uid()) = 'admin'
  );

-- Chunks: Org isolation
create policy "Org chunk access" on public.chunks
  for select using (
    org_id = (select org_id from public.profiles where id = auth.uid())
  );

-- Messages: Users can see their own messages
create policy "User message access" on public.messages
  for all using (user_id = auth.uid());
