alter table public.categories
  add column if not exists semester text not null default '';
